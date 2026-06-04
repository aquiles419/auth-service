import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { BlacklistedToken, Prisma } from '@prisma/client';

@Injectable()
export class BlacklistedTokenRepository {
  constructor(private prisma: PrismaService) {}

  async findByJti(jti: string): Promise<BlacklistedToken | null> {
    return this.prisma.blacklistedToken.findUnique({
      where: { jti },
    });
  }

  async create(
    data: Prisma.BlacklistedTokenCreateInput,
  ): Promise<BlacklistedToken> {
    return this.prisma.blacklistedToken.create({
      data,
    });
  }

  async isBlacklisted(jti: string): Promise<boolean> {
    const blacklistedToken = await this.findByJti(jti);
    return !!blacklistedToken && blacklistedToken.expiresAt > new Date();
  }

  async deleteExpired(): Promise<void> {
    await this.prisma.blacklistedToken.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });
  }
}
