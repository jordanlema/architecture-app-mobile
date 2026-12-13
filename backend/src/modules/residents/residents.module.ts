import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module';
import { Project } from '../projects/project.entity';
import { User } from '../users/user.entity';
import { ProjectResidentController } from './project-resident.controller';
import { ResidentsController } from './residents.controller';
import { ResidentsService } from './residents.service';

@Module({
  imports: [TypeOrmModule.forFeature([Project, User]), AuthModule],
  controllers: [ResidentsController, ProjectResidentController],
  providers: [ResidentsService],
})
export class ResidentsModule {}
