import { formatCurrency } from '../../utils/format';
import { useLanguage } from '../../context/LanguageContext';
import { Button } from '../ui/Button';
import { ErrorAlert } from '../ui/ErrorAlert';

interface CartSummaryProps {
  totalDisplayPrice: number;
  itemCount: number;
  onCheckout: () => void;
  isCheckingOut: boolean;
  checkoutError: string | null;
  onDismissError: () => void;
}

export function CartSummary({
  totalDisplayPrice,
  itemCount,
  onCheckout,
  isCheckingOut,
  checkoutError,
  onDismissError,
}: CartSummaryProps) {
  const { t } = useLanguage();

  return (
    <div className="pt-4 space-y-3">
      <hr className="border-gray-200 dark:border-gray-700" />
      <div className="flex justify-between text-sm">
        <span className="text-gray-600 dark:text-gray-300">{t('subtotalEstimate')}</span>
        <span className="font-semibold text-gray-900 dark:text-gray-100">
          {formatCurrency(totalDisplayPrice)}
        </span>
      </div>
      <p className="text-xs text-gray-400 dark:text-gray-500">{t('priceDisclaimer')}</p>

      {checkoutError && <ErrorAlert message={checkoutError} onDismiss={onDismissError} />}

      <Button
        variant="primary"
        fullWidth
        isLoading={isCheckingOut}
        disabled={itemCount === 0 || isCheckingOut}
        onClick={onCheckout}
      >
        {t('placeOrder')}
      </Button>
    </div>
  );
}
