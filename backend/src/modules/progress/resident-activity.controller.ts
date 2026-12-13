import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';

import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { UserRole } from '../users/user-role.enum';
import { ProgressQueryDto } from './dto/progress-query.dto';
import { ProgressReadService } from './progress-read.service';

@Controller('residents')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ARCHITECT, UserRole.RESIDENT)
export class ResidentActivityController {
  constructor(private readonly progress: ProgressReadService) {}

  @Get(':residentId/activity')
  getActivity(
    @Param('residentId') residentId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ProgressQueryDto,
  ) {
    return this.progress.residentActivity(
      residentId,
      user,
      query.page,
      query.limit,
    );
  }
}
