import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ClipboardList } from 'lucide-react';
import { fetchOrdersApi, cancelOrderApi } from '../api/orders.api';
import { useLanguage } from '../context/LanguageContext';
import { formatCurrency, formatDate, translateApiError, shortOrderId } from '../utils/format';
import { ORDER_STATUS_CONFIG } from '../utils/orderStatus';
import { OrderStatus } from '../types';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { Spinner } from '../components/ui/Spinner';

type StatusFilter = 'all' | OrderStatus;

export function OrderHistoryPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [cancelError, setCancelError] = useState<string | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['orders', page],
    queryFn: () => fetchOrdersApi({ page, limit: 10 }),
  });

  const cancelMutation = useMutation({
    mutationFn: (orderId: string) => cancelOrderApi(orderId),
    onSuccess: () => {
      setCancelError(null);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (err) => setCancelError(translateApiError(err, t)),
  });

  const filterTabs: { value: StatusFilter; labelKey: 'filterAll' | 'filterPending' | 'filterPaid' | 'filterCancelled' }[] = [
    { value: 'all', labelKey: 'filterAll' },
    { value: 'pending_payment', labelKey: 'filterPending' },
    { value: 'paid', labelKey: 'filterPaid' },
    { value: 'cancelled', labelKey: 'filterCancelled' },
  ];

  const filteredOrders = useMemo(() => {
    if (!data) return [];
    if (statusFilter === 'all') return data.data;
    return data.data.filter((order) => order.status === statusFilter);
  }, [data, statusFilter]);

  function handleCancel(orderId: string): void {
    if (window.confirm(t('confirmCancelOrder'))) {
      cancelMutation.mutate(orderId);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ClipboardList className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('orderHistoryTitle')}</h1>
      </div>

      <div className="flex gap-2">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`text-sm px-3 py-1.5 rounded-full font-medium transition-colors ${
              statusFilter === tab.value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {t(tab.labelKey)}
          </button>
        ))}
      </div>

      {cancelError && <ErrorAlert message={cancelError} onDismiss={() => setCancelError(null)} />}

      {isLoading && (
        <div className="flex justify-center py-10">
          <Spinner size="lg" />
        </div>
      )}

      {isError && <ErrorAlert message={t('failedLoadOrders')} />}

      {data && data.data.length === 0 && (
        <p className="text-center text-gray-400 dark:text-gray-500 py-10">{t('noOrdersYet')}</p>
      )}

      {data && data.data.length > 0 && filteredOrders.length === 0 && (
        <p className="text-center text-gray-400 dark:text-gray-500 py-10">{t('noOrdersInFilter')}</p>
      )}

      {filteredOrders.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
                <th className="py-2 px-4">{t('colOrder')}</th>
                <th className="py-2 px-4">{t('colDate')}</th>
                <th className="py-2 px-4">{t('colItems')}</th>
                <th className="py-2 px-4">{t('colTotal')}</th>
                <th className="py-2 px-4">{t('colStatus')}</th>
                <th className="py-2 px-4"></th>
              </tr>
            </thead>
            <tbody className="text-gray-900 dark:text-gray-100">
              {filteredOrders.map((order) => {
                const status = ORDER_STATUS_CONFIG[order.status] ?? ORDER_STATUS_CONFIG.pending_payment;
                return (
                  <tr key={order._id} className="border-b dark:border-gray-700 last:border-0">
                    <td className="py-2 px-4 font-mono text-xs">{shortOrderId(order._id)}</td>
                    <td className="py-2 px-4">{formatDate(order.createdAt)}</td>
                    <td className="py-2 px-4">
                      {order.items.length} {t('itemsCountSuffix')}
                    </td>
                    <td className="py-2 px-4">{formatCurrency(order.grandTotal)}</td>
                    <td className="py-2 px-4">
                      <Badge variant={status.variant}>{t(status.labelKey)}</Badge>
                    </td>
                    <td className="py-2 px-4 flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => navigate(`/receipt/${order._id}`)}>
                        {t('viewButton')}
                      </Button>
                      {order.status === 'pending_payment' && (
                        <Button
                          variant="danger"
                          size="sm"
                          isLoading={cancelMutation.isPending && cancelMutation.variables === order._id}
                          onClick={() => handleCancel(order._id)}
                        >
                          {t('cancelButton')}
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {data?.pagination && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-6">
          <Button variant="secondary" onClick={() => setPage((p) => p - 1)} disabled={page === 1}>
            {t('previous')}
          </Button>
          <span className="text-sm text-gray-600 dark:text-gray-300">
            {t('pageOf', { page, total: data.pagination.totalPages })}
          </span>
          <Button
            variant="secondary"
            onClick={() => setPage((p) => p + 1)}
            disabled={!data.pagination.hasNext}
          >
            {t('next')}
          </Button>
        </div>
      )}
    </div>
  );
}
