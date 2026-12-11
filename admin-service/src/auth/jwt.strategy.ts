import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AdminsService } from '../admins/admins.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly adminsService: AdminsService,
    private readonly configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'change-me-before-deploy',
    });
  }

  async validate(payload: any) {
    if (payload.pending_2fa) {
      throw new UnauthorizedException('Please complete 2FA');
    }
    const admin = await this.adminsService.findById(payload.sub);
    if (!admin || !admin.is_active) {
      throw new UnauthorizedException('Admin is inactive or not found');
    }
    return admin;
  }
}
