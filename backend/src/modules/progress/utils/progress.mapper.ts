import type { ProgressReport } from '../progress-report.entity';
import type { ProgressReportVersion } from '../progress-report-version.entity';

export function toProgressEntry(
  projectId: string,
  report: ProgressReport,
  version: ProgressReportVersion,
) {
  return {
    id: report.id,
    budgetItem: {
      id: report.budgetItem.id,
      code: report.budgetItem.code,
      description: report.budgetItem.description,
      unit: report.budgetItem.unit,
    },
    recordedBy: { id: report.author.id, fullName: report.author.fullName },
    quantity: version.quantity,
    recordedAt: version.recordedAt.toISOString(),
    notes: version.notes,
    latitude: version.latitude,
    longitude: version.longitude,
    photos: [...(version.photos ?? [])]
      .sort((left, right) => left.displayOrder - right.displayOrder)
      .map((photo) => ({
        id: photo.id,
        url: `/projects/${projectId}/progress/${report.id}/photos/${photo.id}`,
      })),
    status: version.status,
    version: version.versionNumber,
    observation: version.observation,
  };
}
