import { OrderStatus } from '../types';
import { TranslationKey } from '../i18n/translations';

export const ORDER_STATUS_CONFIG: Record<
  OrderStatus,
  { variant: 'success' | 'warning' | 'error' | 'neutral'; labelKey: TranslationKey }
> = {
  paid: { variant: 'success', labelKey: 'statusPaid' },
  pending_payment: { variant: 'warning', labelKey: 'statusPending' },
  failed: { variant: 'error', labelKey: 'statusFailed' },
  refunded: { variant: 'neutral', labelKey: 'statusRefunded' },
  cancelled: { variant: 'neutral', labelKey: 'statusCancelled' },
};
