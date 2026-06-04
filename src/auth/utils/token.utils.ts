import { JwtService } from '@nestjs/jwt';
import * as crypto from 'crypto';
import { RefreshTokenRepository } from '../repositories';
import { UserWithRoles, JwtPayload, JwtUserInfo, JwtUserRole } from '../types';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export class TokenUtils {
  constructor(
    private jwtService: JwtService,
    private refreshTokenRepository: RefreshTokenRepository,
  ) {}

  private transformUserRolesToJwtFormat(
    userWithRoles: UserWithRoles,
  ): JwtUserInfo {
    const roles: JwtUserRole[] = userWithRoles.UserRoles.map((userRole) => ({
      roleId: userRole.roleId,
      roleName: userRole.role.name,
      appId: userRole.appId,
      appName: userRole.app.name,
    }));

    return {
      id: userWithRoles.id,
      email: userWithRoles.email,
      firstName: userWithRoles.firstName,
      lastName: userWithRoles.lastName,
      isActive: userWithRoles.isActive,
      isEmailVerified: userWithRoles.isEmailVerified,
      emailVerificationToken: userWithRoles.emailVerificationToken,
      passwordResetToken: userWithRoles.passwordResetToken,
      passwordResetExpires: userWithRoles.passwordResetExpires,
      lastLoginAt: userWithRoles.lastLoginAt,
      googleId: userWithRoles.googleId,
      githubId: userWithRoles.githubId,
      facebookId: userWithRoles.facebookId,
      organizationId: userWithRoles.organizationId,
      personId: userWithRoles.personId,
      registerId: userWithRoles.registerId,
      externalId: userWithRoles.externalId,
      roles,
    };
  }

  async generateTokens(
    userId: string,
    userRoles?: UserWithRoles,
  ): Promise<TokenPair> {
    const jti = crypto.randomUUID();

    const payload: JwtPayload = {
      sub: userId,
      jti,
      user: userRoles
        ? this.transformUserRolesToJwtFormat(userRoles)
        : {
            id: userId,
            email: '',
            firstName: null,
            lastName: null,
            isActive: false,
            isEmailVerified: false,
            emailVerificationToken: null,
            passwordResetToken: null,
            passwordResetExpires: null,
            lastLoginAt: null,
            googleId: null,
            githubId: null,
            facebookId: null,
            organizationId: null,
            personId: null,
            registerId: null,
            roles: [],
            externalId: null,
          },
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: '30d',
    });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await this.refreshTokenRepository.create({
      token: refreshToken,
      user: { connect: { id: userId } },
      expiresAt,
    });

    return {
      accessToken,
      refreshToken,
    };
  }
}
