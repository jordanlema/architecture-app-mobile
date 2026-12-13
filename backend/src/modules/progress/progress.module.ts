import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module';
import { BudgetCategory } from '../budget/budget-category.entity';
import { BudgetItem } from '../budget/budget-item.entity';
import { Project } from '../projects/project.entity';
import { ProjectAccessGuard } from '../projects/guards/project-access.guard';
import { User } from '../users/user.entity';
import { ProgressController } from './progress.controller';
import { ResidentActivityController } from './resident-activity.controller';
import { ProgressPhoto } from './progress-photo.entity';
import { ProgressReport } from './progress-report.entity';
import { ProgressReportVersion } from './progress-report-version.entity';
import { ProgressReview } from './progress-review.entity';
import { ProjectIncident } from './project-incident.entity';
import { IncidentController } from './incident.controller';
import { IncidentService } from './incident.service';
import { ProgressReadService } from './progress-read.service';
import { ProgressWriteService } from './progress-write.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BudgetCategory,
      BudgetItem,
      Project,
      ProgressPhoto,
      ProgressReport,
      ProgressReportVersion,
      ProgressReview,
      ProjectIncident,
      User,
    ]),
    AuthModule,
  ],
  controllers: [
    ProgressController,
    ResidentActivityController,
    IncidentController,
  ],
  providers: [
    ProgressReadService,
    ProgressWriteService,
    IncidentService,
    ProjectAccessGuard,
  ],
})
export class ProgressModule {}
