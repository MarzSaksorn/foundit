import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setLanguage } from '../lib/i18n';
import type { Report } from '../lib/reports';
import { MyReportsView, type MyReportsViewProps } from './MyReportsView';

function makeReport(id: string, overrides: Partial<Report> = {}): Report {
  return {
    id,
    type: 'missing',
    title: `Item ${id}`,
    category: 'Electronics',
    description: 'A blue item last seen near the library.',
    dateLabel: 'Last seen Nov 26, 2026',
    location: 'Library',
    status: 'approved',
    ageDays: 1,
    createdLabel: 'Nov 27, 2026',
    createdBy: 'You',
    createdById: 'member-1',
    initials: 'ME',
    ...overrides,
  };
}

function setup(overrides: Partial<MyReportsViewProps> = {}) {
  const props: MyReportsViewProps = {
    reports: [makeReport('report-1')],
    leadCounts: {},
    leadCountsState: 'ready',
    onOpenReport: vi.fn(),
    onCreateReport: vi.fn(),
    ...overrides,
  };
  render(<MyReportsView {...props} />);
  return props;
}

describe('MyReportsView', () => {
  beforeEach(() => setLanguage('en'));
  afterEach(() => cleanup());

  it('shows all owned reports with visible report status and type', () => {
    const reports = [
      makeReport('pending', { title: 'Pending report', status: 'pending' }),
      makeReport('approved', { title: 'Approved report', status: 'approved' }),
      makeReport('returned', { title: 'Returned report', type: 'found', status: 'returned' }),
      makeReport('rejected', { title: 'Rejected report', type: 'found', status: 'rejected' }),
      makeReport('archived', { title: 'Archived report', status: 'archived' }),
    ];
    setup({ reports });

    const expected = [
      ['Pending report', 'Missing', 'Pending review'],
      ['Approved report', 'Missing', 'Live on board'],
      ['Returned report', 'Found', 'Returned'],
      ['Rejected report', 'Found', 'Rejected'],
      ['Archived report', 'Missing', 'Archived'],
    ];
    for (const [title, type, status] of expected) {
      const row = screen.getByRole('article', { name: title });
      expect(within(row).getByText(type)).toBeInTheDocument();
      expect(within(row).getByText(status)).toBeInTheDocument();
    }
  });

  it('filters reports by missing and found types', async () => {
    const user = userEvent.setup();
    setup({ reports: [
      makeReport('missing-1', { title: 'Missing bottle' }),
      makeReport('found-1', { title: 'Found scarf', type: 'found' }),
    ] });

    await user.selectOptions(screen.getByRole('combobox', { name: 'Report type' }), 'missing');
    expect(screen.getByRole('article', { name: 'Missing bottle' })).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: 'Found scarf' })).not.toBeInTheDocument();

    await user.selectOptions(screen.getByRole('combobox', { name: 'Report type' }), 'found');
    expect(screen.getByRole('article', { name: 'Found scarf' })).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: 'Missing bottle' })).not.toBeInTheDocument();
  });

  it('filters by category, location, date, type, and grouped status', async () => {
    const user = userEvent.setup();
    const reports = [
      makeReport('old', { title: 'Old closed', category: 'Unique category', location: 'Unique place', ageDays: 10, status: 'archived' }),
      makeReport('found', { title: 'Recent found', type: 'found', category: 'Electronics', location: 'Library', ageDays: 2 }),
      makeReport('waiting', { title: 'Recent waiting', category: 'Electronics', location: 'Library', ageDays: 3, status: 'pending' }),
    ];
    setup({ reports });
    const select = (name: string, value: string) => user.selectOptions(screen.getByRole('combobox', { name }), value);
    expect(screen.getAllByRole('article')).toHaveLength(3);
    await select('Report category', 'Unique category');
    expect(screen.getByRole('article', { name: 'Old closed' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(1);
    await select('Report category', 'all');
    await select('Report location', 'Library');
    expect(screen.getAllByRole('article')).toHaveLength(2);
    await select('Report location', 'all');
    await select('Report date', 'week');
    expect(screen.queryByRole('article', { name: 'Old closed' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    await select('Report date', 'all');
    await select('Report type', 'found');
    expect(screen.getAllByRole('article')).toHaveLength(1);
    await select('Report type', 'all');
    await select('Report status', 'closed');
    expect(screen.getByRole('article', { name: 'Old closed' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(1);
    await select('Report status', 'waiting');
    expect(screen.getByRole('article', { name: 'Recent waiting' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });

  it('shows every raw status under All and preserves source order and data', () => {
    const reports = ['pending', 'approved', 'claimed', 'returned', 'rejected', 'archived'].map((status) =>
      makeReport(status, { title: status, status: status as Report['status'] }));
    const original = structuredClone(reports);
    setup({ reports });
    expect(screen.getAllByRole('article').map((row) => within(row).getByRole('heading', { level: 3 }).textContent))
      .toEqual(reports.map((report) => report.title));
    expect(reports).toEqual(original);
  });

  it('preserves summary totals and lead inbox actions after filtering', async () => {
    const user = userEvent.setup();
    const target = makeReport('target', { title: 'Target', category: 'Electronics' });
    const other = makeReport('other', { title: 'Other', type: 'found', category: 'Clothing' });
    const props = setup({ reports: [target, other], leadCounts: { [target.id]: 3 } });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Report category' }), 'Electronics');
    const row = screen.getByRole('article', { name: 'Target' });
    expect(within(row).getByText('3 leads')).toBeInTheDocument();
    await user.click(within(row).getByRole('button', { name: 'View leads' }));
    expect(props.onOpenReport).toHaveBeenCalledWith(target.id, true);
    const summary = screen.getByRole('region', { name: 'Summary of your reports' });
    expect(within(summary).getByText('2')).toBeInTheDocument();
    expect(within(summary).getByText('3')).toBeInTheDocument();
  });

  it('clears the mobile filter draft to All status', async () => {
    const user = userEvent.setup();
    setup({ reports: [makeReport('pending', { title: 'Pending', status: 'pending' }), makeReport('archived', { title: 'Archived', status: 'archived' })] });
    await user.click(screen.getByRole('button', { name: 'Filter your reports' }));
    const dialog = screen.getByRole('dialog');
    await user.selectOptions(within(dialog).getByRole('combobox', { name: 'Report status' }), 'closed');
    await user.click(within(dialog).getByRole('button', { name: 'Clear' }));
    expect(within(dialog).getByRole('combobox', { name: 'Report status' })).toHaveValue('all');
    await user.click(within(dialog).getByRole('button', { name: 'Apply' }));
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('searches titles and descriptions without changing the source list', () => {
    const reports = [
      makeReport('bottle', { title: 'Silver bottle', description: 'Green sticker near the gym.' }),
      makeReport('folder', { title: 'Blue folder', description: 'Math notes inside.' }),
    ];
    setup({ reports });
    const search = screen.getByRole('searchbox', { name: 'Search your reports' });

    fireEvent.change(search, { target: { value: 'green sticker' } });
    expect(screen.getByRole('article', { name: 'Silver bottle' })).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: 'Blue folder' })).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: 'blue folder' } });
    expect(screen.getByRole('article', { name: 'Blue folder' })).toBeInTheDocument();
    expect(reports).toHaveLength(2);

    fireEvent.change(search, { target: { value: '' } });
    expect(screen.getByRole('article', { name: 'Silver bottle' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Blue folder' })).toBeInTheDocument();
  });

  it('shows the total lead count and opens the private inbox for a missing report with leads', async () => {
    const user = userEvent.setup();
    const report = makeReport('missing-with-leads', { title: 'Silver bottle' });
    const props = setup({ reports: [report], leadCounts: { [report.id]: 2 } });

    const summary = screen.getByRole('region', { name: 'Summary of your reports' });
    expect(within(summary).getByText('2')).toBeInTheDocument();
    const row = screen.getByRole('article', { name: 'Silver bottle' });
    expect(within(row).getByText('2 leads')).toBeInTheDocument();
    await user.click(within(row).getByRole('button', { name: 'View leads' }));
    expect(props.onOpenReport).toHaveBeenCalledWith(report.id, true);
  });

  it('shows no-leads state and opens an owned missing report normally', async () => {
    const user = userEvent.setup();
    const report = makeReport('missing-without-leads', { title: 'Blue bottle' });
    const props = setup({ reports: [report], leadCounts: { [report.id]: 0 } });
    const row = screen.getByRole('article', { name: 'Blue bottle' });

    expect(within(row).getByText('No leads yet.')).toBeInTheDocument();
    await user.click(within(row).getByRole('button', { name: 'Open report' }));
    expect(props.onOpenReport).toHaveBeenCalledWith(report.id, false);
  });

  it('omits numeric lead counts and keeps report actions available when counts fail', async () => {
    const user = userEvent.setup();
    const report = makeReport('count-error', { title: 'Lost headphones' });
    const unrelated = makeReport('unrelated', { title: 'Other item', category: 'Clothing', type: 'found' });
    const props = setup({ reports: [report, unrelated], leadCounts: { [report.id]: 9 }, leadCountsState: 'error' });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Report category' }), 'Electronics');
    const row = screen.getByRole('article', { name: 'Lost headphones' });

    expect(within(row).getByText('Lead count unavailable')).toBeInTheDocument();
    expect(within(row).queryByText('9 leads')).not.toBeInTheDocument();
    await user.click(within(row).getByRole('button', { name: 'Open report' }));
    expect(props.onOpenReport).toHaveBeenCalledWith(report.id, false);
  });

  it('shows an empty state with both report creation actions', async () => {
    const user = userEvent.setup();
    const props = setup({ reports: [] });

    expect(screen.getByText('No reports yet.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Report something missing' }));
    await user.click(screen.getByRole('button', { name: 'Report something found' }));
    expect(props.onCreateReport).toHaveBeenNthCalledWith(1, 'missing');
    expect(props.onCreateReport).toHaveBeenNthCalledWith(2, 'found');
  });

  it('keeps filters and report actions keyboard operable with accessible names', async () => {
    const user = userEvent.setup();
    const report = makeReport('keyboard-report', { title: 'Keyboard report' });
    const props = setup({ reports: [report], leadCounts: { [report.id]: 1 } });
    const search = screen.getByRole('searchbox', { name: 'Search your reports' });
    const typeFilter = screen.getByRole('combobox', { name: 'Report type' });
    const viewLeads = screen.getByRole('button', { name: 'View leads' });

    expect(search).toBeInTheDocument();
    typeFilter.focus();
    expect(typeFilter).toHaveFocus();
    await user.selectOptions(typeFilter, 'missing');
    expect(typeFilter).toHaveValue('missing');
    viewLeads.focus();
    expect(viewLeads).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(props.onOpenReport).toHaveBeenCalledWith(report.id, true);
  });

  it('renders the page title and search label in Thai', () => {
    setLanguage('th');
    setup();

    expect(screen.getByRole('heading', { level: 1, name: 'รายงานของฉัน' })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'ค้นหารายงานของคุณ' })).toBeInTheDocument();
  });
});
