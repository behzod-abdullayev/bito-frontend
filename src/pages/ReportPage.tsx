import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, Printer, History, Trash2 } from 'lucide-react';
import { fetchSalesReportApi } from '../api/reports.api';
import { formatCurrency, formatDate } from '../utils/format';
import { useLanguage } from '../context/LanguageContext';
import {
  addReportHistoryEntry,
  clearReportHistory,
  getReportHistory,
  ReportHistoryEntry,
} from '../utils/reportHistory';
import { SalesReport } from '../types';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { ErrorAlert } from '../components/ui/ErrorAlert';

export function ReportPage() {
  const { t } = useLanguage();
  const [from, setFrom] = useState(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [to, setTo] = useState(new Date().toISOString().slice(0, 10));
  const [enabled, setEnabled] = useState(false);
  const [history, setHistory] = useState<ReportHistoryEntry[]>(getReportHistory);
  const lastSavedReport = useRef<SalesReport | null>(null);

  const {
    data: report,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['report', from, to],
    queryFn: () => fetchSalesReportApi(from, to),
    enabled,
    staleTime: 0,
  });

  useEffect(() => {
    if (report && report !== lastSavedReport.current) {
      lastSavedReport.current = report;
      setHistory(addReportHistoryEntry(report));
    }
  }, [report]);

  function handleGenerate(): void {
    if (enabled) {
      refetch();
    } else {
      setEnabled(true);
    }
  }

  function handleViewHistoryEntry(entry: ReportHistoryEntry): void {
    setFrom(entry.from);
    setTo(entry.to);
    if (enabled && entry.from === from && entry.to === to) {
      refetch();
    } else {
      setEnabled(true);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleClearHistory(): void {
    if (window.confirm(t('confirmClearHistory'))) {
      clearReportHistory();
      setHistory([]);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('reportTitle')}</h1>
      </div>

      <div className="flex flex-wrap gap-4 items-end bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 p-4 print:hidden">
        <Input type="date" label={t('fromLabel')} value={from} onChange={(e) => setFrom(e.target.value)} />
        <Input type="date" label={t('toLabel')} value={to} onChange={(e) => setTo(e.target.value)} />
        <Button isLoading={isLoading || isFetching} onClick={handleGenerate}>
          {t('generateReport')}
        </Button>
        {report && enabled && !isLoading && (
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="w-4 h-4" />
            {t('printReportButton')}
          </Button>
        )}
      </div>

      {(isLoading || isFetching) && (
        <div className="flex flex-col items-center justify-center gap-3 py-10 print:hidden">
          <Spinner size="lg" />
          <p className="text-gray-500 dark:text-gray-400">{t('generatingReport')}</p>
        </div>
      )}

      {isError && <ErrorAlert message={t('failedGenerateReport')} />}

      {report && enabled && !isLoading && (
        <>
          <div className="print-header">
            <h1>{t('printReportHeaderTitle')}</h1>
            <p>
              {report.from} → {report.to}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 p-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">{t('totalRevenue')}</p>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {formatCurrency(report.totalRevenue)}
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 p-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">{t('totalMargin')}</p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                {formatCurrency(report.totalMargin)}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 overflow-hidden">
            <h2 className="font-semibold p-4 border-b dark:border-gray-700 text-gray-900 dark:text-white">
              {t('topProductsTitle')}
            </h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
                  <th className="py-2 px-4">#</th>
                  <th className="py-2 px-4">{t('colProduct')}</th>
                  <th className="py-2 px-4">{t('colUnitsSold')}</th>
                  <th className="py-2 px-4">{t('colRevenue')}</th>
                  <th className="py-2 px-4">{t('colMargin')}</th>
                </tr>
              </thead>
              <tbody className="text-gray-900 dark:text-gray-100">
                {report.topProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-4 px-4 text-center text-gray-400 dark:text-gray-500">
                      {t('noPaidOrdersRange')}
                    </td>
                  </tr>
                ) : (
                  report.topProducts.map((p, i) => (
                    <tr key={p.productId} className="border-b dark:border-gray-700 last:border-0">
                      <td className="py-2 px-4">{i + 1}</td>
                      <td className="py-2 px-4">{p.name}</td>
                      <td className="py-2 px-4">{p.totalQuantity}</td>
                      <td className="py-2 px-4">{formatCurrency(p.totalRevenue)}</td>
                      <td className="py-2 px-4">{formatCurrency(p.totalMargin)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="space-y-3 print:hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              {t('reportHistoryTitle')}
            </h2>
          </div>
          {history.length > 0 && (
            <Button variant="danger" size="sm" onClick={handleClearHistory}>
              <Trash2 className="w-3.5 h-3.5" />
              {t('clearHistoryButton')}
            </Button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="text-center text-gray-400 dark:text-gray-500 py-6">{t('noReportHistory')}</p>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
                  <th className="py-2 px-4">{t('historyColDate')}</th>
                  <th className="py-2 px-4">{t('historyColRange')}</th>
                  <th className="py-2 px-4">{t('colRevenue')}</th>
                  <th className="py-2 px-4">{t('colMargin')}</th>
                  <th className="py-2 px-4">{t('historyColTopProduct')}</th>
                  <th className="py-2 px-4"></th>
                </tr>
              </thead>
              <tbody className="text-gray-900 dark:text-gray-100">
                {history.map((entry) => (
                  <tr key={entry.id} className="border-b dark:border-gray-700 last:border-0">
                    <td className="py-2 px-4">{formatDate(entry.generatedAt)}</td>
                    <td className="py-2 px-4">
                      {entry.from} → {entry.to}
                    </td>
                    <td className="py-2 px-4">{formatCurrency(entry.totalRevenue)}</td>
                    <td className="py-2 px-4">{formatCurrency(entry.totalMargin)}</td>
                    <td className="py-2 px-4">{entry.topProduct}</td>
                    <td className="py-2 px-4">
                      <Button variant="ghost" size="sm" onClick={() => handleViewHistoryEntry(entry)}>
                        {t('viewButton')}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
