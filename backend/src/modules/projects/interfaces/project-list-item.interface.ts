import type { ProjectStatus } from '../project-status.enum';

export interface ProjectListItem {
  id: string;
  name: string;
  location: string;
  status: ProjectStatus;
}
