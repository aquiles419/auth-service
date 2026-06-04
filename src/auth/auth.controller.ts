import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Get,
  Head,
  UseGuards,
  BadRequestException,
  UnauthorizedException,
  Req,
  Query,
  Param,
  Res,
  Put,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { LogoutDto } from './dto/logout.dto';
import { PasswordResetRequestDto } from './dto/password-reset-request.dto';
import { PasswordResetDto } from './dto/password-reset.dto';
import { FindEmailByRegisterDto } from './dto/find-email-by-register.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import type { User } from '@prisma/client';
import { UpdateAssociateRoleDto } from './dto/update-associate-role.dto';
import { EmailVerificationDto } from './dto/verify-email.dto';
import { UpdateEmailVerificationTokenDto } from './dto/update-email-verification-token.dto';
import { AddRoleDto } from './dto/add-role.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  private extractSessionInfo(req: Request) {
    return {
      deviceInfo: req.headers['user-agent'] || 'Unknown Device',
      ipAddress: req.ip || req.connection.remoteAddress || 'Unknown IP',
      location: (req.headers['cf-ipcountry'] as string) || undefined,
    };
  }

  @Post('register')
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  async register(@Body() registerDto: RegisterDto, @Req() req: Request) {
    const result = await this.authService.register(registerDto);

    const sessionInfo = this.extractSessionInfo(req);
    const session = await this.authService.createSession(
      result.user.id,
      sessionInfo,
    );

    return {
      ...result,
      session: {
        sessionToken: session.sessionToken,
        expiresAt: session.expiresAt,
      },
    };
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async login(@CurrentUser() user: User, @Req() req: Request) {
    const userWithRoles = await this.authService.findById(user.id);

    if (!userWithRoles) {
      throw new UnauthorizedException('Usuário não encontrado');
    }

    await this.authService.updateLastLogin(user.id);
    const tokens = await this.authService.generateTokensForUser(
      user.id,
      userWithRoles,
    );

    const sessionInfo = this.extractSessionInfo(req);
    const session = await this.authService.createSession(user.id, sessionInfo);

    return {
      ...tokens,
      session: {
        sessionToken: session.sessionToken,
        expiresAt: session.expiresAt,
      },
    };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refreshToken(@Body() refreshTokenDto: RefreshTokenDto) {
    if (refreshTokenDto.sessionToken) {
      await this.authService.updateSessionActivity(
        refreshTokenDto.sessionToken,
      );
    }

    return this.authService.refreshToken(refreshTokenDto.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Body() logoutDto: LogoutDto) {
    if (logoutDto.sessionToken) {
      await this.authService.deactivateSession(logoutDto.sessionToken);
    }

    return this.authService.logout(logoutDto.refreshToken);
  }

  @Get('verify-email')
  @HttpCode(HttpStatus.OK)
  async verifyEmail(@Query('token') token: string) {
    if (!token) {
      throw new BadRequestException('Token de verificação é obrigatório');
    }

    return this.authService.verifyEmail(token);
  }

  @Post('request-password-reset')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 3, ttl: 300000 } })
  async requestPasswordReset(@Body() dto: PasswordResetRequestDto) {
    return this.authService.requestPasswordReset(dto.email, dto.appId);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 300000 } })
  async resetPassword(@Body() dto: PasswordResetDto) {
    return this.authService.resetPassword(dto.code, dto.newPassword, dto.email);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@CurrentUser() user: User) {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
      externalId: user.externalId,
      organizationId: user.organizationId,
      registerId: user.registerId,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('revoke-all-tokens')
  @HttpCode(HttpStatus.OK)
  async revokeAllTokens(@CurrentUser() user: User) {
    return this.authService.revokeAllTokens(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('sessions')
  async getUserSessions(@CurrentUser() user: User) {
    return this.authService.getUserSessions(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('sessions/stats')
  async getSessionStats(@CurrentUser() user: User) {
    return this.authService.getSessionStats(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('sessions/deactivate')
  @HttpCode(HttpStatus.OK)
  async deactivateSession(@Body() body: { sessionToken: string }) {
    if (!body.sessionToken) {
      throw new BadRequestException('Session token é obrigatório');
    }
    await this.authService.deactivateSession(body.sessionToken);
    return { message: 'Sessão desativada com sucesso' };
  }

  @UseGuards(JwtAuthGuard)
  @Post('sessions/deactivate-all')
  @HttpCode(HttpStatus.OK)
  async deactivateAllSessions(@CurrentUser() user: User) {
    await this.authService.deactivateAllUserSessions(user.id);
    return { message: 'Todas as sessões foram desativadas' };
  }

  @Get('system-data')
  async getSystemData() {
    return this.authService.getSystemData();
  }

  @Post('find-email-register')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async findByRegisterId(@Body() dto: FindEmailByRegisterDto) {
    return this.authService.findEmailsByRegisterId(dto.registerId);
  }

  @Head('check-email/:email')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  async checkEmail(@Param('email') email: string, @Res() res: Response) {
    const exists = await this.authService.checkEmail(email);
    return res.status(exists ? HttpStatus.OK : HttpStatus.NOT_FOUND).send();
  }

  @Put('associate/role')
  async updateAssociateRole(
    @Body() updateAssociateDto: UpdateAssociateRoleDto,
  ) {
    return await this.authService.updateAssociateRole(updateAssociateDto);
  }

  @Post('associate/add-role')
  async addRole(@Body() addRoleDto: AddRoleDto) {
    return await this.authService.addRole(addRoleDto);
  }

  @Post('email-verification')
  async emailVerification(@Body() emailVerificationDto: EmailVerificationDto) {
    return this.authService.updateUserEmailVerification(emailVerificationDto);
  }

  @Post('email-update-token')
  async updateUserEmailVerificationToken(
    @Body() emailVerificationTokenDto: UpdateEmailVerificationTokenDto,
  ) {
    return this.authService.updateUserEmailVerificationToken(
      emailVerificationTokenDto,
    );
  }

  @Head('validate-session/:sessionToken')
  async validateSession(
    @Param('sessionToken') sessionToken: string,
    @Res() res: Response,
  ) {
    if (!sessionToken) {
      return res.status(HttpStatus.UNAUTHORIZED).send();
    }
    const isValid = await this.authService.validateSession(sessionToken);
    return res.status(isValid ? HttpStatus.OK : HttpStatus.UNAUTHORIZED).send();
  }
}
