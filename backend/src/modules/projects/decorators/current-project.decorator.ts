import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

import type { Project } from '../project.entity';

export const CurrentProject = createParamDecorator(
  (_: unknown, context: ExecutionContext): Project => {
    const request = context
      .switchToHttp()
      .getRequest<Request & { currentProject: Project }>();
    return request.currentProject;
  },
);
