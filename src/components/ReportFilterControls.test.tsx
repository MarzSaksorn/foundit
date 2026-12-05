import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReportFilterControls from './ReportFilterControls';
import type { ReportFilters } from '../lib/reports';
import { setLanguage } from '../lib/i18n';

afterEach(() => { cleanup(); setLanguage('en'); });

const defaults: ReportFilters = { query: '', type: 'all', category: 'all', location: 'all', date: 'all', status: 'all' };
const filters: ReportFilters = { ...defaults, type: 'missing', category: 'Clothing', location: 'Library', date: 'week', status: 'active' };
const options = { categories: ['Clothing', 'Electronics'], locations: ['Library', 'Gym'] };
const renderControls = (props: Partial<React.ComponentProps<typeof ReportFilterControls>> = {}) => {
  const onChange = props.onChange ?? vi.fn();
  return { onChange, ...render(<ReportFilterControls filters={filters} defaults={defaults} options={options} onChange={onChange} label="Filter reports" variant="board" {...props} />) };
};

describe('ReportFilterControls', () => {
  it('applies desktop selections immediately and preserves other filters', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderControls({ onChange });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Report type' }), 'found');
    expect(onChange).toHaveBeenCalledWith({ ...filters, type: 'found' });
  });

  it('keeps mobile changes in draft until Apply', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderControls({ onChange });
    await user.click(screen.getByRole('button', { name: 'Filter reports' }));
    await user.selectOptions(within(screen.getByRole('dialog')).getByRole('combobox', { name: 'Report type' }), 'found');
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(onChange).toHaveBeenCalledWith({ ...filters, type: 'found' });
  });

  it('discards draft on Cancel and restores focus to opener', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderControls({ onChange });
    const opener = screen.getByRole('button', { name: 'Filter reports' });
    await user.click(opener);
    await user.selectOptions(within(screen.getByRole('dialog')).getByRole('combobox', { name: 'Report type' }), 'found');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onChange).not.toHaveBeenCalled();
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it('clears draft to supplied defaults without closing', async () => {
    const user = userEvent.setup();
    renderControls();
    await user.click(screen.getByRole('button', { name: 'Filter reports' }));
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(within(screen.getByRole('dialog')).getByRole('combobox', { name: 'Report type' })).toHaveValue('all');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it.each(['Escape', 'backdrop'] as const)('discards draft on %s and restores focus', async (dismiss) => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderControls({ onChange });
    const opener = screen.getByRole('button', { name: 'Filter reports' });
    await user.click(opener);
    await user.selectOptions(within(screen.getByRole('dialog')).getByRole('combobox', { name: 'Report type' }), 'found');
    if (dismiss === 'Escape') await user.keyboard('{Escape}');
    else await user.click(screen.getByTestId('report-filter-backdrop'));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it('renders modal semantics and translates filter labels in Thai', async () => {
    setLanguage('th');
    const user = userEvent.setup();
    renderControls({ label: 'กรองรายงาน' });
    await user.click(screen.getByRole('button', { name: 'กรองรายงาน' }));
    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.getByRole('dialog', { name: 'ตัวกรองรายงาน' })).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'นำไปใช้' })).toBeInTheDocument();
  });
});
