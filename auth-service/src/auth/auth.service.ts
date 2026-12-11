import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User, UserRole } from '../users/entities/user.entity';
import { RedisService } from '../redis/redis.service';
import { Twilio } from 'twilio';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
  ) {}

  async sendOtp(phone: string): Promise<{ success: boolean; message: string }> {
    // Generate 6-digit OTP
    const otp =
      phone === '+919999999999'
        ? '123456'
        : Math.floor(100000 + Math.random() * 900000).toString();

    // Save to Redis (5 mins expiry)
    await this.redisService.setOtp(phone, otp);

    const msg91AuthKey = this.configService.get<string>('MSG91_AUTH_KEY');
    const msg91TemplateId = this.configService.get<string>('MSG91_TEMPLATE_ID');
    const msg91SenderId = this.configService.get<string>('MSG91_SENDER_ID') || 'YOCARO';

    // 1. Prioritize MSG91 for real SMS in India
    if (msg91AuthKey && msg91TemplateId && phone !== '+919999999999') {
      try {
        const cleanMobile = phone.replace(/^\+/, ''); // Format without '+' e.g. 919876543210
        const url = `https://control.msg91.com/api/v5/otp?template_id=${encodeURIComponent(
          msg91TemplateId,
        )}&mobile=${encodeURIComponent(cleanMobile)}&authkey=${encodeURIComponent(
          msg91AuthKey,
        )}&otp=${encodeURIComponent(otp)}&sender=${encodeURIComponent(msg91SenderId)}`;

        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
        const resJson: any = await response.json();
        console.log(`[MSG91 OTP] Sent OTP to ${cleanMobile}. Status: ${response.status}`, resJson);
      } catch (err) {
        console.error(`[MSG91 ERROR] Failed to send SMS to ${phone}`, err);
      }
    } else {
      // 2. Twilio SMS / Verify API
      const twilioSid = this.configService.get<string>('TWILIO_ACCOUNT_SID');
      const twilioAuthToken = this.configService.get<string>('TWILIO_AUTH_TOKEN');
      const twilioVerifyServiceSid = this.configService.get<string>('TWILIO_VERIFY_SERVICE_SID');
      const twilioPhoneNumber = this.configService.get<string>('TWILIO_PHONE_NUMBER');

      if (twilioSid && twilioAuthToken && phone !== '+919999999999') {
        try {
          const client = new Twilio(twilioSid, twilioAuthToken);

          if (twilioVerifyServiceSid) {
            // Option A: Twilio Verify Service (handles global carrier delivery automatically)
            await client.verify.v2.services(twilioVerifyServiceSid).verifications.create({
              to: phone,
              channel: 'sms',
            });
            console.log(`[TWILIO VERIFY] OTP dispatched via Verify Service to ${phone}`);
          } else {
            // Option B: Twilio Programmable Messaging
            const messagePayload: any = {
              body: `Your YOCAR verification code is: ${otp}`,
              to: phone,
            };
            if (twilioPhoneNumber) {
              messagePayload.from = twilioPhoneNumber;
            } else {
              // Use Alphanumeric Sender ID 'YOCAR' if supported by target carrier
              messagePayload.from = 'YOCAR';
            }
            await client.messages.create(messagePayload);
            console.log(`[TWILIO SMS] OTP sent to ${phone}`);
          }
        } catch (err: any) {
          console.error(`[TWILIO ERROR] Failed to send SMS to ${phone}:`, err.message || err);
        }
      } else {
        console.log(`[MOCK SMS] OTP for ${phone} is ${otp}`);
      }
    }

    return { success: true, message: 'OTP sent successfully' };
  }

  async verifyOtp(phone: string, otp: string, role?: string): Promise<any> {
    if (role === UserRole.ADMIN || role === 'Admin' || role === 'ADMIN') {
      throw new HttpException('Admin login is not allowed via OTP', HttpStatus.FORBIDDEN);
    }

    try {
      const isTestCredentials = phone === '+919999999999' && otp === '123456';

      if (!isTestCredentials) {
        const isLocked = await this.redisService.checkOtpLockout(phone);
        if (isLocked) {
          throw new BadRequestException('Account locked due to too many failed attempts. Try again later.');
        }

        const storedOtp = await this.redisService.getOtp(phone);

        if (!storedOtp || storedOtp !== otp) {
          const attempts = await this.redisService.incrementOtpAttempts(phone);
          if (attempts >= 5) {
            await this.redisService.lockOtp(phone, 900); // 15 mins
            await this.redisService.resetOtpAttempts(phone);
            throw new BadRequestException('Account locked due to too many failed attempts.');
          }
          throw new BadRequestException('Invalid or expired OTP');
        }

        // OTP matched, delete it and reset attempts
        await this.redisService.deleteOtp(phone);
        await this.redisService.resetOtpAttempts(phone);
      }

      // Find or create user
      let user = await this.userRepository.findOne({ where: { phone } });
      let isNewUser = false;
      if (!user) {
        user = this.userRepository.create({ phone, role: role as any });
        await this.userRepository.save(user);
        isNewUser = true;
      } else if (role && user.role !== role) {
        user.role = role as any;
        await this.userRepository.save(user);
      }

      // TODO: Handle partner auto-creation here or via downstream event
      if (isNewUser && role) {
        console.log(`[MOCK] Auto-creating partner record for role: ${role}`);
      }

      return this.generateTokens(user);
    } catch (error) {
      console.error('[ERROR in verifyOtp]:', error);
      throw new BadRequestException(
        `Verification failed: ${error.message || error}`,
      );
    }
  }

  async refreshTokens(refreshToken: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      const user = await this.userRepository.findOne({
        where: { id: payload.sub },
      });
      if (!user) {
        throw new UnauthorizedException();
      }

      // Verify that the user still has an active session in Redis
      const session = await this.redisService.getSession(user.id);
      if (!session) {
        throw new UnauthorizedException('Session expired');
      }

      return this.generateTokens(user);
    } catch (e) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string): Promise<{ success: boolean }> {
    await this.redisService.deleteSession(userId);
    return { success: true };
  }

  async socialLogin(provider: string, idToken: string, role?: string): Promise<any> {
    if (role === UserRole.ADMIN || role === 'Admin' || role === 'ADMIN') {
      throw new HttpException('Admin login is not allowed via Social Login', HttpStatus.FORBIDDEN);
    }

    // TODO: Verify idToken with Google/Apple/Facebook API
    console.log(
      `[MOCK SOCIAL LOGIN] Verifying ${provider} idToken: ${idToken}`,
    );

    // Mocking finding a user from social email
    const mockEmail = `mock_${provider}@example.com`;
    let user = await this.userRepository.findOne({
      where: { email: mockEmail },
    });
    let isNewUser = false;
    if (!user) {
      // Mocking phone since it's required and unique. In reality, we'd ask for phone if not provided.
      const mockPhone = '+91000000000' + Math.floor(Math.random() * 10);
      user = this.userRepository.create({
        email: mockEmail,
        phone: mockPhone,
        name: 'Social User',
        role: role as any,
      });
      await this.userRepository.save(user);
      isNewUser = true;
    } else if (role && user.role !== role) {
      user.role = role as any;
      await this.userRepository.save(user);
    }

    if (isNewUser && role) {
      console.log(`[MOCK] Auto-creating partner record for role: ${role}`);
    }

    return this.generateTokens(user);
  }

  private async generateTokens(user: User) {
    const payload = { sub: user.id, phone: user.phone, role: user.role };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.getOrThrow<string>(
        'JWT_REFRESH_EXPIRES_IN',
      ) as any,
    });

    // Store session in Redis
    await this.redisService.setSession(user.id, accessToken);

    // Fetch up-to-date profile from user-service
    let finalName = user.name;
    let finalEmail = user.email;
    try {
      const response = await fetch('http://user-service:3002/api/v1/user/profile', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      if (response.ok) {
        const profileResponse = await response.json();
        if (profileResponse?.data) {
          finalName = profileResponse.data.name;
          finalEmail = profileResponse.data.email;
        }
      }
    } catch (err) {
      console.error('[AuthService] Failed to fetch profile from user-service:', err.message);
    }

    let partnerProfileId = null;
    let onboardingStatus = null;
    if (user.role === UserRole.PACKAGE_PARTNER || (user.role as string) === 'PACKAGE_PARTNER' || (user.role as string) === 'TOUR_OPERATOR') {
      try {
        const response = await fetch('http://package-service:3012/api/v1/package-partner/setup/verification-status', {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        });
        if (response.ok) {
          const partnerResponse = await response.json();
          if (partnerResponse?.data) {
            partnerProfileId = partnerResponse.data.partnerId || null;
            onboardingStatus = partnerResponse.data.verificationStatus || null;
          }
        }
      } catch (err) {
        console.error('[AuthService] Failed to fetch partner profile from package-service:', err.message);
      }
    }

    return {
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          phone: user.phone,
          name: finalName,
          email: finalEmail,
          role: user.role,
          partnerProfileId,
          onboardingStatus,
        },
      },
    };
  }
}
