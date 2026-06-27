import { SalesReport } from '../types';

const STORAGE_KEY = 'bito_report_history';
const MAX_ENTRIES = 20;

export interface ReportHistoryEntry {
  id: number;
  from: string;
  to: string;
  totalRevenue: number;
  totalMargin: number;
  generatedAt: string;
  topProduct: string;
}

export function getReportHistory(): ReportHistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addReportHistoryEntry(report: SalesReport): ReportHistoryEntry[] {
  const entry: ReportHistoryEntry = {
    id: Date.now(),
    from: report.from,
    to: report.to,
    totalRevenue: report.totalRevenue,
    totalMargin: report.totalMargin,
    generatedAt: new Date().toISOString(),
    topProduct: report.topProducts[0]?.name ?? '—',
  };

  // Newest first; cap at MAX_ENTRIES, dropping the oldest when exceeded.
  const next = [entry, ...getReportHistory()].slice(0, MAX_ENTRIES);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function clearReportHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}
