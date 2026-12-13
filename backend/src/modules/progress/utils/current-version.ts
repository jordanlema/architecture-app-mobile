import type { ProgressReportVersion } from '../progress-report-version.entity';

export function latestVersion(
  versions: ProgressReportVersion[],
): ProgressReportVersion | null {
  return versions.reduce<ProgressReportVersion | null>(
    (latest, version) =>
      !latest || version.versionNumber > latest.versionNumber
        ? version
        : latest,
    null,
  );
}
