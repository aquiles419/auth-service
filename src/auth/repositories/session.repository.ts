import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma, Session } from '@prisma/client';

export interface CreateSessionData {
  userId: string;
  sessionToken: string;
  deviceInfo?: string;
  ipAddress?: string;
  location?: string;
  expiresAt: Date;
}

export interface UpdateSessionData {
  lastActivity?: Date;
  isActive?: boolean;
  deviceInfo?: string;
  ipAddress?: string;
  location?: string;
}

@Injectable()
export class SessionRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateSessionData): Promise<Session> {
    return await this.prisma.session.create({
      data,
    });
  }

  async findByToken(sessionToken: string): Promise<Session | null> {
    return await this.prisma.session.findUnique({
      where: { sessionToken },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            isActive: true,
          },
        },
      },
    });
  }

  async findByUserId(userId: string): Promise<Session[]> {
    return await this.prisma.session.findMany({
      where: { userId, isActive: true },
      orderBy: { lastActivity: 'desc' },
    });
  }

  async findActiveByUserId(userId: string): Promise<Session[]> {
    return await this.prisma.session.findMany({
      where: {
        userId,
        isActive: true,
        expiresAt: { gt: new Date() },
      },
      orderBy: { lastActivity: 'desc' },
    });
  }

  async updateByToken(
    sessionToken: string,
    data: UpdateSessionData,
  ): Promise<Session> {
    return await this.prisma.session.update({
      where: { sessionToken },
      data,
    });
  }

  async updateLastActivity(sessionToken: string): Promise<Session | null> {
    const session = await this.prisma.session.findUnique({
      where: { sessionToken },
    });

    if (!session) {
      return null;
    }

    return await this.prisma.session.update({
      where: { sessionToken },
      data: { lastActivity: new Date() },
    });
  }

  async deactivateByToken(sessionToken: string): Promise<Session | null> {
    const session = await this.prisma.session.findUnique({
      where: { sessionToken },
    });

    if (!session) {
      return null;
    }

    return await this.prisma.session.update({
      where: { sessionToken },
      data: { isActive: false },
    });
  }

  async deactivateAllByUserId(userId: string): Promise<Prisma.BatchPayload> {
    return await this.prisma.session.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false },
    });
  }

  async deleteExpired(): Promise<Prisma.BatchPayload> {
    return await this.prisma.session.deleteMany({
      where: {
        OR: [{ expiresAt: { lt: new Date() } }, { isActive: false }],
      },
    });
  }

  async deleteByToken(sessionToken: string): Promise<Session> {
    return await this.prisma.session.delete({
      where: { sessionToken },
    });
  }

  async deleteAllByUserId(userId: string): Promise<Prisma.BatchPayload> {
    return await this.prisma.session.deleteMany({
      where: { userId },
    });
  }

  async countActiveByUserId(userId: string): Promise<number> {
    return await this.prisma.session.count({
      where: {
        userId,
        isActive: true,
        expiresAt: { gt: new Date() },
      },
    });
  }
}
