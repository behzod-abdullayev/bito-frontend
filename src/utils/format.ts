import { TranslationKey } from '../i18n/translations';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
}

// Server error codes that map to a fully translated message. INSUFFICIENT_STOCK
// is deliberately excluded — its message is dynamic (product name, quantities)
// and must be shown verbatim per the original spec, not translated.
const ERROR_CODE_KEYS: Record<string, TranslationKey> = {
  AUTH_REQUIRED: 'errAuthRequired',
  INVALID_CREDENTIALS: 'errInvalidCredentials',
  FORBIDDEN: 'errForbidden',
  MISSING_TENANT: 'errMissingTenant',
  VALIDATION_ERROR: 'errValidation',
  ORDER_NOT_FOUND: 'errOrderNotFound',
  INVALID_STATE_TRANSITION: 'errInvalidStateTransition',
  INTERNAL_ERROR: 'errInternal',
  CATEGORY_IN_USE: 'errCategoryInUse',
  CATEGORY_NOT_FOUND: 'errCategoryNotFound',
  INVALID_CURRENT_PASSWORD: 'errInvalidCurrentPassword',
  SELF_ACTION_FORBIDDEN: 'errSelfActionForbidden',
  USER_NOT_FOUND: 'errUserNotFound',
  INVALID_RESET_TOKEN: 'invalidResetToken',
};

export function translateApiError(
  error: unknown,
  t: (key: TranslationKey) => string
): string {
  const code = (error as any)?.response?.data?.code;
  const serverMessage = (error as any)?.response?.data?.message;

  if (code && code !== 'INSUFFICIENT_STOCK' && ERROR_CODE_KEYS[code]) {
    return t(ERROR_CODE_KEYS[code]);
  }

  if (serverMessage) return serverMessage;

  const message = (error as any)?.message;
  if (message) return message;

  return t('errGeneric');
}

export function shortOrderId(id: string): string {
  return `#${id.slice(-8)}`;
}
