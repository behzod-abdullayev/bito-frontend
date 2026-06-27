import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Printer } from 'lucide-react';
import { fetchReceiptApi, simulatePaymentApi } from '../api/orders.api';
import { useLanguage } from '../context/LanguageContext';
import { formatCurrency, formatDate, translateApiError, shortOrderId } from '../utils/format';
import { ORDER_STATUS_CONFIG } from '../utils/orderStatus';
import { Spinner } from '../components/ui/Spinner';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export function ReceiptPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useLanguage();

  const {
    data: order,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['receipt', orderId],
    queryFn: () => fetchReceiptApi(orderId!),
    refetchInterval: (query) => {
      if (query.state.data?.status === 'pending_payment') return 3000;
      return false;
    },
  });

  const simulateMutation = useMutation({
    mutationFn: () => simulatePaymentApi(orderId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['receipt', orderId] });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-gray-500 dark:text-gray-400">{t('loadingReceipt')}</p>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="max-w-md mx-auto space-y-4">
        <ErrorAlert message={t('failedLoadReceipt')} />
        <Button onClick={() => navigate('/catalog')}>{t('backToCatalog')}</Button>
      </div>
    );
  }

  const status = ORDER_STATUS_CONFIG[order.status] ?? ORDER_STATUS_CONFIG.pending_payment;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 max-w-2xl mx-auto space-y-6 print:shadow-none print:rounded-none">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('receiptTitle')}</h1>
        <Badge variant={status.variant}>{t(status.labelKey)}</Badge>
      </div>

      <div className="text-sm text-gray-500 dark:text-gray-400">
        <p>
          {t('orderLabel')} {shortOrderId(order._id)}
        </p>
        <p>{formatDate(order.createdAt)}</p>
      </div>

      {order.status === 'pending_payment' && (
        <div className="bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 space-y-3 text-sm text-yellow-800 dark:text-yellow-200 print:hidden">
          <p>{t('waitingPayment')}</p>
          {simulateMutation.isError && (
            <ErrorAlert message={translateApiError(simulateMutation.error, t)} />
          )}
          <Button
            variant="secondary"
            size="sm"
            isLoading={simulateMutation.isPending}
            onClick={() => simulateMutation.mutate()}
          >
            {t('simulatePaymentButton')}
          </Button>
        </div>
      )}

      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
            <th className="py-2">{t('itemColumn')}</th>
            <th className="py-2">{t('qtyColumn')}</th>
            <th className="py-2">{t('unitPriceColumn')}</th>
            <th className="py-2">{t('totalColumn')}</th>
          </tr>
        </thead>
        <tbody className="text-gray-900 dark:text-gray-100">
          {order.items.map((item) => (
            <tr key={item.productId} className="border-b dark:border-gray-700 last:border-0">
              <td className="py-2">{item.name}</td>
              <td className="py-2">{item.quantity}</td>
              <td className="py-2">{formatCurrency(item.unitPrice)}</td>
              <td className="py-2">{formatCurrency(item.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-between font-bold text-lg text-gray-900 dark:text-white">
        <span>{t('grandTotal')}</span>
        <span>{formatCurrency(order.grandTotal)}</span>
      </div>

      <div className="flex gap-3 print:hidden">
        <Button variant="secondary" onClick={() => navigate('/catalog')}>
          {t('backToCatalog')}
        </Button>
        <Button variant="secondary" onClick={() => window.print()}>
          <Printer className="w-4 h-4" />
          {t('printReceipt')}
        </Button>
      </div>
    </div>
  );
}
