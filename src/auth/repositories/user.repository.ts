import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { User, Prisma, UserPasswordHistory } from '@prisma/client';
import {
  UserWithRoles,
  UserCreateWithRoleInput,
  UserCreateResponse,
} from '../types';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { AddRoleDto } from '../dto/add-role.dto';

@Injectable()
export class UserRepository {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return null;
    }

    return user;
  }

  async findByEmailWithRoles(email: string): Promise<UserWithRoles | null> {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        UserRoles: {
          include: {
            role: true,
            app: true,
          },
        },
      },
    });
  }

  async findById(id: string): Promise<UserWithRoles | null> {
    return await this.prisma.user.findUnique({
      where: { id },
      include: {
        UserRoles: {
          include: {
            role: true,
            app: true,
          },
        },
      },
    });
  }

  async findActiveById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: {
        id,
        isActive: true,
      },
    });
  }

  async create(data: UserCreateWithRoleInput): Promise<UserCreateResponse> {
    const { roleId, appId, ...userData } = data;

    const userWithRoles = await this.prisma.user.create({
      data: {
        ...userData,
        UserRoles: {
          create: {
            role: {
              connect: { id: roleId },
            },
            app: {
              connect: { id: appId },
            },
          },
        },
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isActive: true,
        isEmailVerified: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
        organizationId: true,
        personId: true,
        registerId: true,
        CPF: true,
        externalId: true,
        UserRoles: {
          select: {
            id: true,
            userId: true,
            roleId: true,
            appId: true,
            createdAt: true,
            updatedAt: true,
            role: {
              select: {
                id: true,
                name: true,
                createdAt: true,
                updatedAt: true,
              },
            },
            app: {
              select: {
                id: true,
                name: true,
                createdAt: true,
                updatedAt: true,
              },
            },
          },
        },
      },
    });

    return userWithRoles;
  }

  async createPasswordHistory(
    userId: string,
    password: string,
  ): Promise<UserPasswordHistory> {
    const data = await this.prisma.userPasswordHistory.create({
      data: {
        userId,
        password,
        createdAt: new Date(),
      },
    });

    return data;
  }

  async getPasswordHistory(userId: string): Promise<UserPasswordHistory[]> {
    const lastPasswords = await this.prisma.userPasswordHistory.findMany({
      where: { userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
    });

    return lastPasswords;
  }

  async deleteOldestPasswordHistory(userId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const oldest = await tx.userPasswordHistory.findFirst({
        where: { userId },
        orderBy: { createdAt: 'asc' },
      });

      if (oldest) {
        await tx.userPasswordHistory.delete({
          where: { id: oldest.id },
        });
      }
    });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { lastLoginAt: new Date() },
    });
  }

  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return await this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({
      where: { id },
    });
  }

  async findByEmailVerificationToken(token: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: {
        emailVerificationToken: token,
      },
    });
  }

  async updateEmailVerification(id: string): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: {
        isEmailVerified: true,
        emailVerificationToken: null,
      },
    });
  }

  async findByPasswordResetToken(token: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: {
        passwordResetToken: token,
        passwordResetExpires: {
          gt: new Date(),
        },
      },
    });
  }

  async updatePasswordResetToken(
    email: string,
    token: string,
    expiresAt: Date,
  ): Promise<void> {
    await this.prisma.user.update({
      where: { email },
      data: {
        passwordResetToken: token,
        passwordResetExpires: expiresAt,
      },
    });
  }

  async updatePasswordAndClearReset(
    id: string,
    hashedPassword: string,
  ): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: {
        password: hashedPassword,
        passwordResetToken: null,
        passwordResetExpires: null,
      },
    });
  }

  async addFailedLoginAttempts(id: string): Promise<void> {
    const addFailedLoginAttempts = await this.prisma.user.update({
      where: { id },
      data: {
        failedLoginAttempts: {
          increment: 1,
        },
      },
    });

    if (addFailedLoginAttempts.failedLoginAttempts >= 5) {
      await this.prisma.user.update({
        where: { id },
        data: {
          isActive: false,
        },
      });
    }
  }

  async resetFailedLoginAttempts(id: string): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: {
        failedLoginAttempts: 0,
      },
    });
  }

  async findEmailByRegister(registerId: string): Promise<User[]> {
    const length = registerId.length;

    if (length === 10) {
      const user = await this.prisma.user.findMany({
        where: {
          registerId: registerId,
        },
      });
      return user;
    } else if (length === 7 || length === 8) {
      const users = await this.prisma.user.findMany({
        where: {
          registerId: {
            startsWith: registerId,
          },
        },
      });
      return users;
    }

    return [];
  }

  async findUserRoleByUserAndRoleAndApp(
    userId: string,
    roleId: string,
    appId: string,
  ) {
    return await this.prisma.userRoles.findFirst({
      where: {
        userId,
        roleId,
        appId,
      },
    });
  }

  async updateUserRegisterId(userId: string, registerId: string) {
    return await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        registerId,
      },
    });
  }

  async createUserRole(userId: string, roleId: string, appId: string) {
    return await this.prisma.userRoles.create({
      data: {
        userId,
        roleId,
        appId,
      },
    });
  }

  async updateUserEmailVerification(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        isEmailVerified: true,
        emailVerificationToken: null,
      },
    });

    return user;
  }

  async updateUserEmailVerificationToken(
    userId: string,
    email: string,
    token: string,
  ) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
        email,
      },
    });

    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        emailVerificationToken: token,
      },
    });

    return user;
  }

  async addRole(data: AddRoleDto) {
    const user = await this.prisma.user.findUnique({
      where: {
        email: data.email,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    const userRoleExists = await this.prisma.userRoles.findFirst({
      where: {
        userId: user.id,
        roleId: data.roleId,
        appId: data.appId,
      },
    });

    if (userRoleExists) {
      throw new ConflictException('Regra já associada ao usuário');
    }

    return await this.prisma.userRoles.create({
      data: {
        userId: user.id,
        roleId: data.roleId,
        appId: data.appId,
      },
    });
  }
}
