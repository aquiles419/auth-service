import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RegisterDto } from './dto/register.dto';
import { User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import {
  UserRepository,
  RefreshTokenRepository,
  BlacklistedTokenRepository,
} from './repositories';
import { TokenUtils } from './utils';
import { SessionService, RoleService, AppService } from './services';
import {
  UserCreateResponse,
  UserCreateWithRoleInput,
  UserWithRoles,
  JwtPayload,
} from './types';
import SendGrid from '../service/sendGrid';
import { maskEmail } from '../common';
import { UpdateAssociateRoleDto } from './dto/update-associate-role.dto';
import { EmailVerificationDto } from './dto/verify-email.dto';
import { UpdateEmailVerificationTokenDto } from './dto/update-email-verification-token.dto';
import { AddRoleDto } from './dto/add-role.dto';

@Injectable()
export class AuthService {
  private tokenUtils: TokenUtils;

  constructor(
    private userRepository: UserRepository,
    private refreshTokenRepository: RefreshTokenRepository,
    private blacklistedTokenRepository: BlacklistedTokenRepository,
    private sessionService: SessionService,
    private roleService: RoleService,
    private appService: AppService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private sendGrid: SendGrid,
  ) {
    this.tokenUtils = new TokenUtils(
      this.jwtService,
      this.refreshTokenRepository,
    );
  }

  private hasJti(obj: unknown): obj is JwtPayload {
    return (
      obj !== null &&
      typeof obj === 'object' &&
      'jti' in obj &&
      typeof (obj as Record<string, unknown>).jti === 'string'
    );
  }

  async register(registerDto: RegisterDto): Promise<{
    user: UserCreateResponse;
    accessToken: string;
    refreshToken: string;
  }> {
    const {
      email,
      password,
      firstName,
      lastName,
      roleId,
      appId,
      registerId,
      organizationId,
      personId,
      CPF,
      externalId,
    } = registerDto;

    const existingUser = await this.userRepository.findByEmail(email);

    if (existingUser) {
      throw new ConflictException('Email já está em uso');
    }

    const saltRounds = parseInt(
      this.configService.get<string>('BCRYPT_ROUNDS', '12'),
    );
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const emailVerificationToken = randomBytes(32).toString('hex');

    const data: UserCreateWithRoleInput = {
      email,
      password: hashedPassword,
      firstName,
      lastName,
      emailVerificationToken,
      roleId,
      appId,
      registerId,
      organizationId,
      personId,
      CPF,
      externalId,
    };

    const user = await this.userRepository.create(data);

    await this.userRepository.createPasswordHistory(user.id, hashedPassword);

    const tokens = await this.tokenUtils.generateTokens(user.id);

    const app = await this.appService.getAppById(appId);
    if (app) {
      await this.sendGrid.sendRegisterEmail(
        user.email,
        emailVerificationToken,
        app.name,
      );
    }

    return {
      user,
      ...tokens,
    };
  }

  async refreshToken(refreshToken: string) {
    const tokenRecord =
      await this.refreshTokenRepository.findByToken(refreshToken);

    if (
      !tokenRecord ||
      tokenRecord.isRevoked ||
      tokenRecord.expiresAt < new Date()
    ) {
      throw new UnauthorizedException('Refresh token inválido');
    }

    await this.refreshTokenRepository.revokeByToken(refreshToken);

    const userWithRoles = await this.userRepository.findById(
      tokenRecord.userId,
    );
    const tokens = await this.tokenUtils.generateTokens(
      tokenRecord.userId,
      userWithRoles ?? undefined,
    );

    return tokens;
  }

  async logout(refreshToken: string) {
    const tokenRecord =
      await this.refreshTokenRepository.findByToken(refreshToken);

    if (!tokenRecord) {
      throw new UnauthorizedException(
        'Refresh token inválido ou não encontrado',
      );
    }

    if (tokenRecord.isRevoked) {
      throw new UnauthorizedException('Refresh token já foi revogado');
    }

    if (tokenRecord.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expirado');
    }

    try {
      const decoded: unknown = this.jwtService.decode(refreshToken);

      if (this.hasJti(decoded)) {
        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + 15);

        await this.blacklistedTokenRepository.create({
          jti: decoded.jti,
          expiresAt,
        });
      }
    } catch (error) {
      console.error(error);
    }

    await this.refreshTokenRepository.revokeByToken(refreshToken);

    return { message: 'Logout realizado com sucesso' };
  }

  async validateUser(userId: string): Promise<User | null> {
    if (!userId) {
      return null;
    }

    return this.userRepository.findActiveById(userId);
  }

  async validateCredentials(
    email: string,
    password: string,
  ): Promise<User | null> {
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      return null;
    }

    if (!user.isActive) {
      throw new ForbiddenException(
        'Sua conta foi bloqueada. Entre em contato com o suporte técnico.',
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      await this.userRepository.addFailedLoginAttempts(user.id);
      throw new UnauthorizedException('Credenciais Inválidas');
    }

    await this.userRepository.resetFailedLoginAttempts(user.id);

    return user;
  }

  async isTokenBlacklisted(jti: string): Promise<boolean> {
    return this.blacklistedTokenRepository.isBlacklisted(jti);
  }

  async hasValidRefreshToken(userId: string): Promise<boolean> {
    const refreshTokens =
      await this.refreshTokenRepository.findValidByUserId(userId);
    return refreshTokens.length > 0;
  }

  async updateLastLogin(userId: string): Promise<void> {
    await this.userRepository.updateLastLogin(userId);
  }

  async generateTokensForUser(userId: string, userRoles?: UserWithRoles) {
    return this.tokenUtils.generateTokens(userId, userRoles);
  }

  async revokeAllTokens(userId: string) {
    await this.refreshTokenRepository.revokeAllByUserId(userId);

    return { message: 'Todos os tokens foram revogados' };
  }

  async findById(id: string): Promise<UserWithRoles | null> {
    const data = await this.userRepository.findById(id);

    if (!data?.isActive) {
      throw new UnauthorizedException('Usuário não está ativo');
    }
    return data;
  }

  async createSession(
    userId: string,
    sessionInfo?: {
      deviceInfo?: string;
      ipAddress?: string;
      location?: string;
    },
  ) {
    await this.sessionService.enforceSessionLimit(userId);

    return this.sessionService.createSession(userId, sessionInfo);
  }

  async getUserSessions(userId: string) {
    return this.sessionService.getUserSessions(userId);
  }

  async deactivateSession(sessionToken: string) {
    const wasDeactivated =
      await this.sessionService.deactivateSession(sessionToken);
    if (!wasDeactivated) {
      throw new UnauthorizedException(
        'Session token inválido ou não encontrado',
      );
    }
    return { message: 'Sessão desativada com sucesso' };
  }

  async deactivateAllUserSessions(userId: string) {
    return this.sessionService.deactivateAllUserSessions(userId);
  }

  async getSessionStats(userId: string) {
    return this.sessionService.getSessionStats(userId);
  }

  async validateSession(sessionToken: string) {
    return this.sessionService.findActiveSession(sessionToken);
  }

  async updateSessionActivity(sessionToken: string) {
    return this.sessionService.updateSessionActivity(sessionToken);
  }

  async verifyEmail(token: string) {
    const user = await this.userRepository.findByEmailVerificationToken(token);

    if (!user) {
      throw new UnauthorizedException(
        'Token de verificação inválido ou expirado',
      );
    }

    if (user.isEmailVerified) {
      throw new ConflictException('Email já foi verificado');
    }

    await this.userRepository.updateEmailVerification(user.id);

    return {
      message: 'Email verificado com sucesso',
      user: {
        id: user.id,
        email: user.email,
        isEmailVerified: true,
      },
    };
  }

  async requestPasswordReset(email: string, appId: string) {
    const user = await this.userRepository.findByEmailWithRoles(email);

    if (!user) {
      throw new UnauthorizedException('Email não encontrado');
    }

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 15);

    await this.userRepository.updatePasswordResetToken(
      email,
      resetCode,
      expiresAt,
    );

    const app = await this.appService.getAppById(appId);

    if (!app) {
      throw new UnauthorizedException('AppId inválido');
    }

    await this.sendGrid.sendPasswordResetEmail(
      email,
      resetCode,
      app.url || '',
      app.name,
    );

    return {
      message: 'Código de redefinição enviado para seu email',
      expiresIn: '15 minutos',
    };
  }

  async resetPassword(code: string, newPassword: string, email?: string) {
    let user: User | null = null;

    if (email) {
      const userByEmail = await this.userRepository.findByEmail(email);
      if (userByEmail && userByEmail.passwordResetToken === code) {
        user = userByEmail;
      }
    } else {
      user = await this.userRepository.findByPasswordResetToken(code);
    }

    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado');
    }

    if (!user.passwordResetExpires || user.passwordResetExpires < new Date()) {
      throw new UnauthorizedException('Código expirado');
    }

    const lastPasswords = await this.userRepository.getPasswordHistory(user.id);

    lastPasswords.forEach((i) => {
      const isPasswordReused = bcrypt.compareSync(newPassword, i.password);

      if (isPasswordReused) {
        throw new UnauthorizedException(
          'As últimas 5 senhas não podem ser reutilizadas',
        );
      }
    });

    const saltRounds = parseInt(
      this.configService.get<string>('BCRYPT_ROUNDS', '12'),
    );
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    await this.userRepository.updatePasswordAndClearReset(
      user.id,
      hashedPassword,
    );

    await this.userRepository.createPasswordHistory(user.id, hashedPassword);

    if (lastPasswords.length >= 5) {
      await this.userRepository.deleteOldestPasswordHistory(user.id);
    }

    return {
      message: 'Senha redefinida com sucesso',
    };
  }

  async getSystemData() {
    const [roles, apps] = await Promise.all([
      this.roleService.getAllRoles(),
      this.appService.getAllApps(),
    ]);

    return {
      roles,
      apps,
    };
  }

  async findEmailsByRegisterId(
    registerId: string,
  ): Promise<{ emails: string[] }> {
    const users = await this.userRepository.findEmailByRegister(registerId);

    if (users.length === 0) {
      throw new NotFoundException('Matricula não encontrada');
    }

    return {
      emails: users.map((user) => maskEmail(user.email)),
    };
  }

  async checkEmail(email: string): Promise<boolean> {
    const user = await this.userRepository.findByEmail(email);
    return !!user;
  }

  async updateAssociateRole(updateAssociateDto: UpdateAssociateRoleDto) {
    const user = await this.userRepository.findByEmail(
      updateAssociateDto.email,
    );

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    if (user.registerId) {
      const registerInDb = user.registerId.slice(0, -2);

      if (registerInDb !== updateAssociateDto.registerId) {
        throw new NotFoundException(
          'Matrícula não corresponde ao usuário cadastrado',
        );
      }
    }

    const existingRole =
      await this.userRepository.findUserRoleByUserAndRoleAndApp(
        user.id,
        updateAssociateDto.roleId,
        updateAssociateDto.appId,
      );

    if (existingRole) {
      return { message: 'Usuário já possui esta role' };
    }

    let userUpdate = user;
    if (!user.registerId) {
      const register = updateAssociateDto.registerId + '00';
      userUpdate = await this.userRepository.updateUserRegisterId(
        user.id,
        register,
      );
    }

    const userRoles = await this.userRepository.createUserRole(
      userUpdate.id,
      updateAssociateDto.roleId,
      updateAssociateDto.appId,
    );

    return {
      userId: userUpdate.id,
      roleId: userRoles.roleId,
      message: 'Role associada com sucesso',
    };
  }

  async updateUserEmailVerification(
    emailVerificationDto: EmailVerificationDto,
  ) {
    const user = await this.userRepository.findById(
      emailVerificationDto.userId,
    );

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    if (user.email !== emailVerificationDto.email) {
      throw new UnauthorizedException('Email inválido');
    }

    if (user.emailVerificationToken !== emailVerificationDto.token) {
      throw new UnauthorizedException('Token inválido');
    }

    if (user.isEmailVerified) {
      throw new ConflictException('Email já foi verificado');
    }

    await this.userRepository.updateUserEmailVerification(user.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        isEmailVerified: true,
      },
    };
  }

  async updateUserEmailVerificationToken(
    updateEmailVerificationTokenDto: UpdateEmailVerificationTokenDto,
  ): Promise<{ message: string }> {
    const token = randomBytes(3)
      .readUIntBE(0, 3)
      .toString()
      .padStart(6, '0')
      .slice(0, 6);

    const user = await this.userRepository.updateUserEmailVerificationToken(
      updateEmailVerificationTokenDto.userId,
      updateEmailVerificationTokenDto.email,
      token,
    );

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    const app = await this.appService.getAppById(
      updateEmailVerificationTokenDto.appId,
    );

    if (!app) {
      throw new NotFoundException('AppId inválido');
    }

    await this.sendGrid.sendAccountActivationEmail(
      user.email,
      token,
      app.name,
      app.url || '',
    );

    return {
      message: `/perfil/verify=true&token=${token}`,
    };
  }

  async addRole(addRoleDto: AddRoleDto) {
    return this.userRepository.addRole(addRoleDto);
  }
}
