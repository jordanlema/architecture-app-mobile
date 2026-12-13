import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module';
import { Budget } from '../budget/budget.entity';
import { User } from '../users/user.entity';
import { ProjectAccessGuard } from './guards/project-access.guard';
import { Project } from './project.entity';
import { ProjectDetailController } from './project-detail.controller';
import { ProjectService } from './project.service';
import { ProjectsController } from './projects.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Project, User, Budget]), AuthModule],
  controllers: [ProjectsController, ProjectDetailController],
  providers: [ProjectService, ProjectAccessGuard],
})
export class ProjectsModule {}
