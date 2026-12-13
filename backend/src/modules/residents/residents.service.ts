import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'bcrypt';
import { QueryFailedError, Repository } from 'typeorm';

import { MESSAGES } from '../../common/constants/messages';
import { Project } from '../projects/project.entity';
import { UserRole } from '../users/user-role.enum';
import { User } from '../users/user.entity';
import type { CreateResidentDto } from './dto/create-resident.dto';
import type { ResidentSummary } from './interfaces/resident-summary.interface';

@Injectable()
export class ResidentsService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Project) private readonly projects: Repository<Project>,
  ) {}

  async create(
    ownerId: string,
    dto: CreateResidentDto,
  ): Promise<ResidentSummary> {
    if (Buffer.byteLength(dto.password, 'utf8') > 72) {
      throw new BadRequestException(MESSAGES.residents.passwordTooLong);
    }
    const owner = await this.users.findOneByOrFail({ id: ownerId });
    const resident = this.users.create({
      fullName: dto.fullName.trim(),
      email: dto.email.trim().toLowerCase(),
      password: await hash(dto.password, 12),
      roles: [UserRole.RESIDENT],
      createdBy: owner,
    });
    try {
      const saved = await this.users.save(resident);
      return this.toSummary(saved, []);
    } catch (error: unknown) {
      if (isDuplicateEmail(error))
        throw new ConflictException(MESSAGES.residents.duplicateEmail);
      throw error;
    }
  }

  async list(ownerId: string): Promise<ResidentSummary[]> {
    const residents = await this.users.find({
      where: { createdBy: { id: ownerId } },
      order: { fullName: 'ASC' },
    });
    return Promise.all(
      residents.map(async (resident) => this.loadSummary(resident)),
    );
  }

  async listAvailable(ownerId: string) {
    const residents = await this.users.find({
      where: { createdBy: { id: ownerId }, isActive: true },
      order: { fullName: 'ASC' },
    });
    return residents.map(({ id, fullName, email }) => ({
      id,
      fullName,
      email,
    }));
  }

  async getOne(ownerId: string, residentId: string) {
    const resident = await this.findOwnedResident(ownerId, residentId);
    return {
      id: resident.id,
      fullName: resident.fullName,
      email: resident.email,
    };
  }

  async assignToProject(
    ownerId: string,
    project: Project,
    residentId: string,
  ): Promise<void> {
    const resident = await this.findOwnedResident(ownerId, residentId);
    project.resident = resident;
    await this.projects.save(project);
  }

  async removeFromProject(project: Project): Promise<void> {
    project.resident = null;
    await this.projects.save(project);
  }

  private async loadSummary(resident: User): Promise<ResidentSummary> {
    const projects = await this.projects.find({
      where: { resident: { id: resident.id } },
      select: { id: true, name: true },
    });
    return this.toSummary(
      resident,
      projects.map(({ id, name }) => ({ id, name })),
    );
  }

  private async findOwnedResident(
    ownerId: string,
    residentId: string,
  ): Promise<User> {
    const resident = await this.users.findOne({
      where: { id: residentId, createdBy: { id: ownerId }, isActive: true },
    });
    if (!resident || !resident.roles.includes(UserRole.RESIDENT))
      throw new NotFoundException(MESSAGES.residents.notFound);
    return resident;
  }

  private toSummary(
    resident: User,
    projects: Array<{ id: string; name: string }>,
  ): ResidentSummary {
    return {
      id: resident.id,
      fullName: resident.fullName,
      email: resident.email,
      projects,
      lastProgressAt: null,
    };
  }
}

function isDuplicateEmail(error: unknown): boolean {
  return (
    error instanceof QueryFailedError &&
    isUniqueConstraint(
      (error as QueryFailedError & { driverError?: { code?: string } })
        .driverError?.code,
    )
  );
}

function isUniqueConstraint(code: string | undefined): boolean {
  return code === '23505';
}
