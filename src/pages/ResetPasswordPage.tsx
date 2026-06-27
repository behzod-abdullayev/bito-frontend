import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { resetPasswordApi } from '../api/auth.api';
import { translateApiError } from '../utils/format';
import { PasswordInput } from '../components/ui/PasswordInput';
import { Button } from '../components/ui/Button';
import { ErrorAlert } from '../components/ui/ErrorAlert';

export function ResetPasswordPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () => resetPasswordApi(token, newPassword),
    onError: (err) => setError(translateApiError(err, t)),
  });

  function handleSubmit(e: React.FormEvent): void {
    e.preventDefault();

    if (newPassword.length < 8) {
      setError(t('passwordTooShort'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t('passwordsDoNotMatch'));
      return;
    }

    setError(null);
    mutation.mutate();
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 w-full max-w-md space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400 text-center">
            {t('resetPasswordPageTitle')}
          </h1>
        </div>

        {!token ? (
          <ErrorAlert message={t('invalidResetToken')} />
        ) : mutation.isSuccess ? (
          <div className="flex flex-col items-center gap-3 text-center py-4">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
            <p className="text-sm text-gray-700 dark:text-gray-200">
              {t('passwordResetSuccessMessage')}
            </p>
            <Button variant="primary" onClick={() => navigate('/login')}>
              {t('backToLogin')}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <PasswordInput
              label={t('newPasswordLabel')}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
            <PasswordInput
              label={t('confirmNewPasswordLabel')}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />

            {error && <ErrorAlert message={error} onDismiss={() => setError(null)} />}

            <Button type="submit" variant="primary" fullWidth isLoading={mutation.isPending}>
              {t('saveButton')}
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
