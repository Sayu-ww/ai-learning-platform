import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { nanoid } from 'nanoid';
import { randomBytes } from 'node:crypto';
import { OrganizationsService } from '@modules/organizations/organizations.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private organizationsService: OrganizationsService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return null;
    }

    const { passwordHash, ...result } = user;
    return result;
  }

  async register(email: string, password: string, displayName: string) {
    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.usersService.create({
      email,
      passwordHash,
      role: 'student',
    });

    await this.usersService.createProfile(user.id, {
      displayName,
      language: 'en',
    });

    const tokens = await this.generateTokens(user.id, user.email, user.role, false);
    const profile = await this.usersService.getProfile(user.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isGuest: false,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      profile,
      ...tokens,
    };
  }

  async login(user: any) {
    const tokens = await this.generateTokens(user.id, user.email, user.role, user.isGuest);
    const profile = await this.usersService.getProfile(user.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isGuest: user.isGuest,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      profile,
      ...tokens,
    };
  }

  async refresh(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      const storedToken = await this.usersService.findRefreshToken(refreshToken);
      if (!storedToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      await this.usersService.deleteRefreshToken(storedToken.id);

      const user = await this.usersService.findById(payload.sub);

      return this.generateTokens(user.id, user.email, user.role, user.isGuest);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string, refreshToken: string) {
    const storedToken = await this.usersService.findRefreshToken(refreshToken);
    if (storedToken) {
      await this.usersService.deleteRefreshToken(storedToken.id);
    }
  }

  async guestEntry(code: string, displayName: string) {
    await this.organizationsService.previewJoinCode(code);
    const email = `guest-${randomBytes(18).toString('hex')}@guest.invalid`;
    const passwordHash = await bcrypt.hash(randomBytes(32).toString('hex'), 10);
    const user = await this.usersService.create({
      email,
      passwordHash,
      role: 'student',
      isGuest: true,
    });

    try {
      await this.usersService.createProfile(user.id, {
        displayName: displayName.trim(),
        language: 'en',
      });
      const membership = await this.organizationsService.join(user.id, code);
      const profile = await this.usersService.getProfile(user.id);
      const tokens = await this.generateTokens(user.id, user.email, user.role, true);

      return {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          isGuest: true,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        profile,
        membership,
        ...tokens,
      };
    } catch (error) {
      await this.usersService.delete(user.id);
      throw error;
    }
  }

  async linkGuest(userId: string, email: string, password: string) {
    const guest = await this.usersService.findById(userId);
    if (!guest.isGuest) {
      throw new BadRequestException('Only a guest session can be linked to an account.');
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await this.usersService.findByEmail(normalizedEmail)) {
      throw new ConflictException('An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.usersService.update(userId, {
      email: normalizedEmail,
      passwordHash,
      isGuest: false,
    });
    const profile = await this.usersService.getProfile(userId);
    const tokens = await this.generateTokens(user.id, user.email, user.role, false);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        isGuest: false,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      profile,
      ...tokens,
    };
  }

  private async generateTokens(userId: string, email: string, role: string, isGuest = false) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: userId, email, role, isGuest },
        {
          secret: this.configService.get<string>('JWT_SECRET'),
          expiresIn: this.configService.get<string>('JWT_EXPIRES_IN', '15m'),
        },
      ),
      this.jwtService.signAsync(
        { sub: userId, email, role, isGuest, jti: nanoid() },
        {
          secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
          expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d'),
        },
      ),
    ]);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.usersService.createRefreshToken({
      userId,
      token: refreshToken,
      expiresAt,
    });

    return { accessToken, refreshToken };
  }
}
