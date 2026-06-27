import { useState } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { loginApi } from '../api/auth.api';
import { translateApiError } from '../utils/format';
import { Input } from '../components/ui/Input';
import { PasswordInput } from '../components/ui/PasswordInput';
import { Button } from '../components/ui/Button';
import { ErrorAlert } from '../components/ui/ErrorAlert';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () => loginApi(email, password),
    onSuccess: ({ token, user }) => {
      login(token, user, rememberMe);
      navigate('/catalog');
    },
    onError: (err) => setError(translateApiError(err, t)),
  });

  if (isAuthenticated) {
    return <Navigate to="/catalog" replace />;
  }

  function handleSubmit(e: React.FormEvent): void {
    e.preventDefault();
    mutation.mutate();
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 w-full max-w-md space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-blue-600 dark:text-blue-400 text-center">BITO POS</h1>
          <p className="text-center text-gray-500 dark:text-gray-400 mt-1">{t('signInTitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={t('emailLabel')}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />

          <PasswordInput
            label={t('passwordLabel')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              {t('rememberMe')}
            </label>
            <Link
              to="/forgot-password"
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              {t('forgotPassword')}
            </Link>
          </div>

          {error && <ErrorAlert message={error} onDismiss={() => setError(null)} />}

          <Button type="submit" variant="primary" fullWidth isLoading={mutation.isPending}>
            {t('signInButton')}
          </Button>
        </form>
      </div>
    </div>
  );
}
