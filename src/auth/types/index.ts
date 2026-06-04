import { Prisma, User } from '@prisma/client';

export type UserCreateWithRoleInput = Prisma.UserCreateInput & {
  roleId: string;
  appId: string;
  registerId?: string;
  organizationId?: string;
  personId?: string;
};

export type UserWithRoles = Omit<User, 'password'> & {
  UserRoles: Array<{
    id: string;
    userId: string;
    roleId: string;
    appId: string;
    createdAt: Date;
    updatedAt: Date;
    role: {
      id: string;
      name: string;
      createdAt: Date;
      updatedAt: Date;
    };
    app: {
      id: string;
      name: string;
      createdAt: Date;
      updatedAt: Date;
    };
  }>;
};

export type UserCreateResponse = {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  isActive: boolean;
  isEmailVerified: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  organizationId: string | null;
  personId: string | null;
  registerId: string | null;
  CPF: string | null;
  externalId: string | null;
  UserRoles: Array<{
    id: string;
    userId: string;
    roleId: string;
    appId: string;
    createdAt: Date;
    updatedAt: Date;
    role: {
      id: string;
      name: string;
      createdAt: Date;
      updatedAt: Date;
    };
    app: {
      id: string;
      name: string;
      createdAt: Date;
      updatedAt: Date;
    };
  }>;
};

export interface JwtUserRole {
  roleId: string;
  roleName: string;
  appId: string;
  appName: string;
}

export interface JwtUserInfo {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  isActive: boolean;
  isEmailVerified: boolean;
  emailVerificationToken: string | null;
  passwordResetToken: string | null;
  passwordResetExpires: Date | null;
  lastLoginAt: Date | null;
  googleId: string | null;
  githubId: string | null;
  facebookId: string | null;
  organizationId: string | null;
  personId: string | null;
  registerId: string | null;
  roles: JwtUserRole[];
  externalId: string | null;
}

export interface JwtPayload {
  sub: string;
  jti: string;
  user: JwtUserInfo;
  iat?: number;
  exp?: number;
}
