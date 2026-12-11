import { Controller, Post, Body, Req, UnauthorizedException, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';

@Controller('api/v1/admin/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: any) {
    const admin = await this.authService.validateAdmin(body.email, body.password);
    if (!admin) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const authResult = await this.authService.login(admin);
    return {
      token: authResult.access_token,
      access_token: authResult.access_token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role?.name || 'Admin',
      },
      ...authResult,
    };
  }

  @Post('logout')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async logout() {
    return { success: true, message: 'Logged out successfully' };
  }

  @Post('verify-2fa')
  @HttpCode(HttpStatus.OK)
  async verify2FA(@Body() body: any) {
    return this.authService.verify2FA(body.temp_token, body.token);
  }
}
