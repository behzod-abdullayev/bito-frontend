import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { forgotPasswordApi } from '../api/auth.api';
import { translateApiError } from '../utils/format';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { ErrorAlert } from '../components/ui/ErrorAlert';

export function ForgotPasswordPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () => forgotPasswordApi(email),
    onError: (err) => setError(translateApiError(err, t)),
  });

  function handleSubmit(e: React.FormEvent): void {
    e.preventDefault();
    setError(null);
    mutation.mutate();
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 w-full max-w-md space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400 text-center">
            {t('forgotPasswordTitle')}
          </h1>
          <p className="text-center text-gray-500 dark:text-gray-400 mt-1 text-sm">
            {t('forgotPasswordSubtitle')}
          </p>
        </div>

        {mutation.isSuccess ? (
          <div className="flex flex-col items-center gap-3 text-center py-4">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
            <p className="text-sm text-gray-700 dark:text-gray-200">{t('resetLinkSent')}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label={t('emailLabel')}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            {error && <ErrorAlert message={error} onDismiss={() => setError(null)} />}

            <Button type="submit" variant="primary" fullWidth isLoading={mutation.isPending}>
              {t('sendResetLink')}
            </Button>
          </form>
        )}

        <Link
          to="/login"
          className="block text-center text-sm text-blue-600 dark:text-blue-400 hover:underline"
        >
          {t('backToLogin')}
        </Link>
      </div>
    </div>
  );
}
