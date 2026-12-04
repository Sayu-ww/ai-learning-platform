import { Controller, Post, Body, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { LocalAuthGuard } from './guards/local-auth.guard';
import {
  GuestEntryDto,
  LinkGuestAccountDto,
  RegisterDto,
  LoginDto,
  RefreshTokenDto,
} from './dto/auth.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import type { AuthenticatedRequest, LocalAuthRequest } from '@common/types/authenticated-request';
import { RoleGuard } from '@common/guards/role.guard';
import { Roles, USER_ROLES } from '@common/decorators/roles.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  @ApiResponse({ status: 409, description: 'User already exists' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(
      registerDto.email,
      registerDto.password,
      registerDto.displayName,
    );
  }

  @Post('guest-entry')
  @ApiOperation({ summary: 'Start a guest session with an organization join code' })
  async guestEntry(@Body() dto: GuestEntryDto) {
    return this.authService.guestEntry(dto.code, dto.displayName);
  }

  @UseGuards(LocalAuthGuard, RoleGuard)
  @Roles(...USER_ROLES)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Request() req: LocalAuthRequest, @Body() loginDto: LoginDto) {
    return this.authService.login(req.user);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully' })
  @ApiResponse({ status: 401, description: 'Invalid refresh token' })
  async refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.authService.refresh(refreshTokenDto.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout and invalidate refresh token' })
  @ApiResponse({ status: 200, description: 'Logout successful' })
  async logout(@Request() req: AuthenticatedRequest, @Body() refreshTokenDto: RefreshTokenDto) {
    await this.authService.logout(req.user?.userId, refreshTokenDto.refreshToken);
    return { message: 'Logout successful' };
  }

  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(...USER_ROLES)
  @Post('link-guest')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Link the current guest identity to an account' })
  async linkGuest(@Request() req: AuthenticatedRequest, @Body() dto: LinkGuestAccountDto) {
    return this.authService.linkGuest(req.user.userId, dto.email, dto.password);
  }
}
