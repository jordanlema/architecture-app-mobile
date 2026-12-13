export interface ResidentSummary {
  id: string;
  fullName: string;
  email: string;
  projects: Array<{ id: string; name: string }>;
  lastProgressAt: string | null;
}
