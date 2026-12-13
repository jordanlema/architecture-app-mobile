import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';

import { MESSAGES } from '../../common/constants/messages';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { UserRole } from '../users/user-role.enum';
import { CreateResidentDto } from './dto/create-resident.dto';
import { ResidentsService } from './residents.service';

@Controller('residents')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ARCHITECT)
export class ResidentsController {
  constructor(private readonly residents: ResidentsService) {}

  @Post()
  @ResponseMessage(MESSAGES.residents.created)
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateResidentDto,
  ) {
    return this.residents.create(user.id, dto);
  }

  @Get('available')
  getAvailable(@CurrentUser() user: AuthenticatedUser) {
    return this.residents.listAvailable(user.id);
  }

  @Get()
  getAll(@CurrentUser() user: AuthenticatedUser) {
    return this.residents.list(user.id);
  }

  @Get(':residentId')
  getOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('residentId') residentId: string,
  ) {
    return this.residents.getOne(user.id, residentId);
  }
}
