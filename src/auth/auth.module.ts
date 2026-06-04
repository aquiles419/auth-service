import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import {
  UserRepository,
  RefreshTokenRepository,
  BlacklistedTokenRepository,
  SessionRepository,
  RoleRepository,
  AppRepository,
} from './repositories';
import { SessionService, RoleService, AppService } from './services';
import SendGrid from '../service/sendGrid';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'fallback-secret',
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '15m',
        },
      }),
      inject: [ConfigService],
    }),
    PrismaModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    SessionService,
    RoleService,
    AppService,
    JwtStrategy,
    LocalStrategy,
    JwtAuthGuard,
    UserRepository,
    RefreshTokenRepository,
    BlacklistedTokenRepository,
    SessionRepository,
    RoleRepository,
    AppRepository,
    SendGrid,
  ],
  exports: [AuthService, JwtAuthGuard],
})
export class AuthModule {}
