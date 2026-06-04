import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AppSelect } from '../dto/app.dto';

@Injectable()
export class AppRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<AppSelect[]> {
    return await this.prisma.app.findMany({
      orderBy: {
        name: 'asc',
      },
      select: {
        name: true,
        id: true,
        description: true,
        url: true,
      },
    });
  }

  async findById(id: string): Promise<AppSelect | null> {
    return await this.prisma.app.findUnique({
      where: { id },
      select: {
        name: true,
        id: true,
        description: true,
        url: true,
      },
    });
  }

  async findByName(name: string): Promise<AppSelect | null> {
    return await this.prisma.app.findUnique({
      where: { name },
      select: {
        name: true,
        id: true,
        description: true,
        url: true,
      },
    });
  }
}
