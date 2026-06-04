import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Roles } from '@prisma/client';
import { RoleSelect } from '../dto';

@Injectable()
export class RoleRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<RoleSelect[]> {
    return await this.prisma.roles.findMany({
      orderBy: {
        name: 'asc',
      },
      select: {
        name: true,
        id: true,
        description: true,
      },
    });
  }

  async findById(id: string): Promise<RoleSelect | null> {
    return await this.prisma.roles.findUnique({
      where: { id },
      select: {
        name: true,
        id: true,
        description: true,
      },
    });
  }

  async findByName(name: string): Promise<RoleSelect | null> {
    return await this.prisma.roles.findUnique({
      where: { name },
      select: {
        name: true,
        id: true,
        description: true,
      },
    });
  }
}
