import { Injectable } from '@nestjs/common';
import { AppRepository } from '../repositories';
import { AppSelect } from '../dto';

@Injectable()
export class AppService {
  constructor(private appRepository: AppRepository) {}

  async getAllApps(): Promise<AppSelect[]> {
    return await this.appRepository.findAll();
  }

  async getAppById(id: string): Promise<AppSelect | null> {
    return await this.appRepository.findById(id);
  }

  async getAppByName(name: string): Promise<AppSelect | null> {
    return await this.appRepository.findByName(name);
  }
}
