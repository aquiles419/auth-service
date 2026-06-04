import { Injectable } from '@nestjs/common';
import { RoleRepository } from '../repositories';
import { RoleSelect } from '../dto';

@Injectable()
export class RoleService {
  constructor(private roleRepository: RoleRepository) {}

  async getAllRoles(): Promise<RoleSelect[]> {
    return await this.roleRepository.findAll();
  }

  async getRoleById(id: string): Promise<RoleSelect | null> {
    return await this.roleRepository.findById(id);
  }

  async getRoleByName(name: string): Promise<RoleSelect | null> {
    return await this.roleRepository.findByName(name);
  }
}
