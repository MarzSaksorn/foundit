import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useI18n } from '../lib/i18n';
import type { ReportFilters } from '../lib/reports';

type Props = {
  filters: ReportFilters;
  options: { categories: string[]; locations: string[] };
  defaults: ReportFilters;
  onChange: (filters: ReportFilters) => void;
  label: string;
  variant: 'board' | 'my-reports';
};
type Dimension = 'type' | 'category' | 'location' | 'date' | 'status';

export function ReportFilterControls({ filters, options, defaults, onChange, label, variant }: Props) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ReportFilters>(filters);
  const opener = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const titleId = `report-filter-title-${variant}`;
  const controlLabels: Record<Dimension, string> = {
    type: t('Report type'), category: t('Report category'), location: t('Report location filter'), date: t('Report date filter'), status: t('Report status filter'),
  };

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const first = panel.current?.querySelector<HTMLElement>('select,button');
    first?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.stopPropagation(); close(); }
      if (event.key === 'Tab' && panel.current) {
        const focusables = [...panel.current.querySelectorAll<HTMLElement>('select,button:not([disabled])')];
        if (focusables.length === 0) return;
        if (event.shiftKey && document.activeElement === focusables[0]) { event.preventDefault(); focusables[focusables.length - 1]?.focus(); }
        else if (!event.shiftKey && document.activeElement === focusables[focusables.length - 1]) { event.preventDefault(); focusables[0]?.focus(); }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener('keydown', onKeyDown); };
  }, [open]);

  function close() {
    setOpen(false);
    requestAnimationFrame(() => opener.current?.focus());
  }
  function openSheet() { setDraft({ ...filters }); setOpen(true); }
  function update(target: ReportFilters, dimension: Dimension, value: string): ReportFilters {
    return { ...target, [dimension]: value } as ReportFilters;
  }
  function select(dimension: Dimension, optionsForSelect: Array<[string, string]>, value: string, change: (next: ReportFilters) => void) {
    return <label className="report-filter-field" key={dimension}><span>{controlLabels[dimension]}</span><select aria-label={controlLabels[dimension]} value={value} onChange={(event: ChangeEvent<HTMLSelectElement>) => change(update(dimension === 'type' || dimension === 'category' || dimension === 'location' || dimension === 'date' || dimension === 'status' ? (open ? draft : filters) : filters, dimension, event.target.value))}>{optionsForSelect.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select></label>;
  }
  const groups: Record<Dimension, Array<[string, string]>> = {
    type: [['all', t('All')], ['missing', t('Missing')], ['found', t('Found')]],
    category: [['all', t('All categories')], ...options.categories.map((value) => [value, value] as [string, string])],
    location: [['all', t('All locations')], ...options.locations.map((value) => [value, value] as [string, string])],
    date: [['all', t('Any time')], ['week', t('Past week')], ['older', t('Older')]],
    status: [['all', t('All')], ['active', t('Active')], ['waiting', t('Waiting')], ['closed', t('Closed')]],
  };
  const renderFields = (value: ReportFilters, change: (next: ReportFilters) => void) => <div className="report-filter-fields">{(['type', 'category', 'location', 'date', 'status'] as Dimension[]).map((dimension) => select(dimension, groups[dimension], value[dimension], change))}</div>;
  const setDesktop = (next: ReportFilters) => onChange({ ...filters, ...next, query: filters.query });

  return <section className={`report-filter-controls ${variant}`} aria-label={label}>
    <div className="report-filter-desktop">{renderFields(filters, setDesktop)}</div>
    <button ref={opener} type="button" className="report-filter-open" aria-label={label} aria-expanded={open} aria-haspopup="dialog" onClick={openSheet}><span aria-hidden="true">☷</span><span>{label}</span></button>
    {open && <div className="report-filter-backdrop" data-testid="report-filter-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <div className="report-filter-sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={panel}>
        <header className="report-filter-header"><h2 id={titleId}>{t('Filter reports')}</h2><button type="button" className="report-filter-close" aria-label={t('Close filters')} onClick={close}>×</button></header>
        {renderFields(draft, (next) => setDraft({ ...next, query: draft.query }))}
        <footer className="report-filter-actions"><button type="button" className="report-filter-clear" onClick={() => setDraft({ ...defaults })}>{t('Clear')}</button><button type="button" onClick={close}>{t('Cancel')}</button><button type="button" className="report-filter-apply" onClick={() => { onChange({ ...draft, query: filters.query }); close(); }}>{t('Apply')}</button></footer>
      </div>
    </div>}
  </section>;
}

export default ReportFilterControls;
