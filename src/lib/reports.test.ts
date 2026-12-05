import { describe, expect, it } from 'vitest';
import { getReportFilterOptions, initialReports, matchesReportStatusFilter, type Report, type ReportStatus } from './reports';

describe('matchesReportStatusFilter', () => {
  const statuses: ReportStatus[] = ['pending', 'approved', 'claimed', 'returned', 'rejected', 'archived'];

  it('matches every persisted status for the all filter', () => {
    for (const status of statuses) {
      expect(matchesReportStatusFilter(status, 'all')).toBe(true);
    }
  });

  it('matches only approved reports for the active filter', () => {
    for (const status of statuses) {
      expect(matchesReportStatusFilter(status, 'active')).toBe(status === 'approved');
    }
  });

  it('matches only pending reports for the waiting filter', () => {
    for (const status of statuses) {
      expect(matchesReportStatusFilter(status, 'waiting')).toBe(status === 'pending');
    }
  });

  it('matches claimed, returned, rejected, and archived reports for the closed filter', () => {
    const closedStatuses: ReportStatus[] = ['claimed', 'returned', 'rejected', 'archived'];
    for (const status of statuses) {
      expect(matchesReportStatusFilter(status, 'closed')).toBe(closedStatuses.includes(status));
    }
  });
});

describe('getReportFilterOptions', () => {
  it('includes configured categories and locations followed by distinct historical values', () => {
    const reports: Report[] = [
      { ...initialReports[0], category: 'Unlisted category', location: 'Remote room' },
      { ...initialReports[1], category: 'Clothing', location: 'Remote room' },
      { ...initialReports[2], category: 'Another category', location: 'Another place' },
    ];

    const options = getReportFilterOptions(reports);

    expect(options.categories).toEqual([
      'Clothing', 'Electronics', 'Keys & cards', 'School supplies', 'Sports', 'Other', 'Valuables',
      'Unlisted category', 'Another category',
    ]);
    expect(options.locations).toEqual([
      'Main hallway', 'Library', 'Gym', 'Science wing', 'Cafeteria', 'Courtyard', 'Arts building',
      'Remote room', 'Another place',
    ]);
  });

  it('does not mutate reports or return the all-options sentinel values', () => {
    const reports = [initialReports[0]];
    const original = structuredClone(reports);

    const options = getReportFilterOptions(reports);

    expect(reports).toEqual(original);
    expect(options.categories).not.toContain('All categories');
    expect(options.locations).not.toContain('All locations');
    expect(new Set(options.categories).size).toBe(options.categories.length);
    expect(new Set(options.locations).size).toBe(options.locations.length);
  });
});
