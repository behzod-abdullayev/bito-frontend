import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { UserCircle } from 'lucide-react';
import { changePasswordApi } from '../api/auth.api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { translateApiError } from '../utils/format';
import { PasswordInput } from '../components/ui/PasswordInput';
import { Button } from '../components/ui/Button';
import { ErrorAlert } from '../components/ui/ErrorAlert';

export function ProfilePage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () => changePasswordApi(currentPassword, newPassword),
    onSuccess: () => {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setFormError(null);
      showToast(t('passwordChangedSuccess'));
    },
    onError: (err) => setFormError(translateApiError(err, t)),
  });

  function handleSubmit(e: React.FormEvent): void {
    e.preventDefault();

    if (newPassword.length < 8) {
      setFormError(t('passwordTooShort'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError(t('passwordsDoNotMatch'));
      return;
    }

    setFormError(null);
    mutation.mutate();
  }

  return (
    <div className="max-w-lg space-y-6">
      <div className="flex items-center gap-2">
        <UserCircle className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('profileTitle')}</h1>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 p-4 space-y-3">
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('emailLabel')}</p>
          <p className="text-sm text-gray-900 dark:text-gray-100">{user?.email}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('colRole')}</p>
          <p className="text-sm text-gray-900 dark:text-gray-100">
            {user?.role === 'admin' ? t('roleAdmin') : t('roleCashier')}
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 p-4 space-y-4">
        <h2 className="font-semibold text-gray-900 dark:text-white">
          {t('changePasswordSectionTitle')}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <PasswordInput
            label={t('currentPasswordLabel')}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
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

          {formError && <ErrorAlert message={formError} onDismiss={() => setFormError(null)} />}

          <Button type="submit" variant="primary" isLoading={mutation.isPending}>
            {t('saveButton')}
          </Button>
        </form>
      </div>
    </div>
  );
}
