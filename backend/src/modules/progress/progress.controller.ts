import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
  Res,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';

import { MESSAGES } from '../../common/constants/messages';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { CurrentProject } from '../projects/decorators/current-project.decorator';
import { ProjectAuth } from '../projects/decorators/project-auth.decorator';
import type { Project } from '../projects/project.entity';
import { UserRole } from '../users/user-role.enum';
import {
  MAX_PROGRESS_PHOTOS,
  MAX_PROGRESS_PHOTO_BYTES,
} from './constants/progress.constants';
import { CreateProgressDto } from './dto/create-progress.dto';
import { CreateRectificationDto } from './dto/create-rectification.dto';
import { ProgressQueryDto } from './dto/progress-query.dto';
import { ReviewProgressDto } from './dto/review-progress.dto';
import { UpdateProgressDto } from './dto/update-progress.dto';
import { ProgressReadService } from './progress-read.service';
import { ProgressWriteService } from './progress-write.service';

@Controller('projects/:projectId/progress')
export class ProgressController {
  constructor(
    private readonly reads: ProgressReadService,
    private readonly writes: ProgressWriteService,
  ) {}

  @Post()
  @ProjectAuth(UserRole.ARCHITECT)
  @UseInterceptors(
    FilesInterceptor('photos', MAX_PROGRESS_PHOTOS, {
      limits: {
        fileSize: MAX_PROGRESS_PHOTO_BYTES,
        files: MAX_PROGRESS_PHOTOS,
      },
    }),
  )
  @ResponseMessage(MESSAGES.progress.create)
  create(
    @CurrentProject() project: Project,
    @CurrentUser() user: AuthenticatedUser,
    @Headers('idempotency-key') key: string | undefined,
    @Body() dto: CreateProgressDto,
    @UploadedFiles() files: Express.Multer.File[] = [],
  ) {
    return this.writes.create(project, user.id, key, dto, files);
  }

  @Get('summary')
  @ProjectAuth(UserRole.ARCHITECT, UserRole.RESIDENT)
  getSummary(@CurrentProject() project: Project) {
    return this.reads.summary(project.id);
  }

  @Get('budget-items')
  @ProjectAuth(UserRole.ARCHITECT)
  getRecordableItems(@CurrentProject() project: Project) {
    return this.reads.recordableItems(project.id);
  }

  @Get('filter-options')
  @ProjectAuth(UserRole.ARCHITECT, UserRole.RESIDENT)
  getFilterOptions(
    @CurrentProject() project: Project,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.reads.filterOptions(project.id, user);
  }

  @Get('financial-summary')
  @ProjectAuth(UserRole.ARCHITECT)
  getFinancialSummary(@CurrentProject() project: Project) {
    return this.reads.financialSummary(project.id);
  }

  @Get()
  @ProjectAuth(UserRole.ARCHITECT, UserRole.RESIDENT)
  list(
    @CurrentProject() project: Project,
    @CurrentUser() user: AuthenticatedUser,
    @Query() filters: ProgressQueryDto,
  ) {
    return this.reads.list(project.id, user, filters);
  }

  @Get(':progressId/history')
  @ProjectAuth(UserRole.ARCHITECT, UserRole.RESIDENT)
  getHistory(
    @CurrentProject() project: Project,
    @Param('progressId') reportId: string,
  ) {
    return this.reads.history(project.id, reportId);
  }

  @Get(':progressId/photos/:photoId')
  @ProjectAuth(UserRole.ARCHITECT, UserRole.RESIDENT)
  async getPhoto(
    @CurrentProject() project: Project,
    @Param('progressId') reportId: string,
    @Param('photoId') photoId: string,
    @Res() response: Response,
  ): Promise<void> {
    const photo = await this.writes.getPhoto(project.id, reportId, photoId);
    response.setHeader('Content-Type', photo.mimeType);
    response.setHeader('Cache-Control', 'private, max-age=300');
    response.send(photo.data);
  }

  @Get(':progressId')
  @ProjectAuth(UserRole.ARCHITECT, UserRole.RESIDENT)
  getOne(
    @CurrentProject() project: Project,
    @Param('progressId') reportId: string,
  ) {
    return this.reads.getOne(project.id, reportId);
  }

  @Patch(':progressId')
  @ProjectAuth(UserRole.ARCHITECT)
  @UseInterceptors(
    FilesInterceptor('photos', MAX_PROGRESS_PHOTOS, {
      limits: {
        fileSize: MAX_PROGRESS_PHOTO_BYTES,
        files: MAX_PROGRESS_PHOTOS,
      },
    }),
  )
  @ResponseMessage(MESSAGES.progress.updated)
  update(
    @CurrentProject() project: Project,
    @CurrentUser() user: AuthenticatedUser,
    @Param('progressId') reportId: string,
    @Body() dto: UpdateProgressDto,
    @UploadedFiles() files: Express.Multer.File[] = [],
  ) {
    return this.writes.update(project, reportId, user.id, dto, files);
  }

  @Post(':progressId/rectifications')
  @ProjectAuth(UserRole.ARCHITECT)
  @UseInterceptors(
    FilesInterceptor('photos', MAX_PROGRESS_PHOTOS, {
      limits: {
        fileSize: MAX_PROGRESS_PHOTO_BYTES,
        files: MAX_PROGRESS_PHOTOS,
      },
    }),
  )
  @ResponseMessage(MESSAGES.progress.rectificationCreated)
  rectify(
    @CurrentProject() project: Project,
    @CurrentUser() user: AuthenticatedUser,
    @Param('progressId') reportId: string,
    @Body() dto: CreateRectificationDto,
    @UploadedFiles() files: Express.Multer.File[] = [],
  ) {
    return this.writes.rectify(project, reportId, user.id, dto, files);
  }

  @Post(':progressId/review')
  @ProjectAuth(UserRole.RESIDENT)
  @ResponseMessage(MESSAGES.progress.reviewed)
  review(
    @CurrentProject() project: Project,
    @CurrentUser() user: AuthenticatedUser,
    @Param('progressId') reportId: string,
    @Body() dto: ReviewProgressDto,
  ) {
    return this.writes.review(project, reportId, user.id, dto);
  }

  @Delete(':progressId')
  @ProjectAuth(UserRole.ARCHITECT)
  @ResponseMessage(MESSAGES.progress.voided)
  voidReport(
    @CurrentProject() project: Project,
    @CurrentUser() user: AuthenticatedUser,
    @Param('progressId') reportId: string,
  ) {
    return this.writes.voidReport(project, reportId, user.id);
  }
}
