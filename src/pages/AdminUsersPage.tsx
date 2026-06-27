import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Users, Plus } from 'lucide-react';
import {
  fetchAdminUsersApi,
  createUserApi,
  setUserStatusApi,
  resetUserPasswordApi,
  deactivateUserApi,
} from '../api/adminUsers.api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { formatDate, translateApiError } from '../utils/format';
import { AdminUser, CreateUserInput, UserRole } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { PasswordInput } from '../components/ui/PasswordInput';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { Modal } from '../components/ui/Modal';

const EMPTY_FORM: CreateUserInput = { email: '', password: '', role: 'cashier' };

export function AdminUsersPage() {
  const { t } = useLanguage();
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateUserInput>(EMPTY_FORM);
  const [createError, setCreateError] = useState<string | null>(null);

  const [resetTarget, setResetTarget] = useState<AdminUser | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetError, setResetError] = useState<string | null>(null);

  const [listError, setListError] = useState<string | null>(null);

  const { data: users, isLoading, isError } = useQuery({
    queryKey: ['admin-users'],
    queryFn: fetchAdminUsersApi,
  });

  function invalidate(): void {
    queryClient.invalidateQueries({ queryKey: ['admin-users'] });
  }

  const createMutation = useMutation({
    mutationFn: (input: CreateUserInput) => createUserApi(input),
    onSuccess: () => {
      invalidate();
      closeCreateModal();
    },
    onError: (err) => setCreateError(translateApiError(err, t)),
  });

  const statusMutation = useMutation({
    mutationFn: ({ userId, isActive }: { userId: string; isActive: boolean }) =>
      setUserStatusApi(userId, isActive),
    onSuccess: () => {
      setListError(null);
      invalidate();
    },
    onError: (err) => setListError(translateApiError(err, t)),
  });

  const deactivateMutation = useMutation({
    mutationFn: (userId: string) => deactivateUserApi(userId),
    onSuccess: () => {
      setListError(null);
      invalidate();
    },
    onError: (err) => setListError(translateApiError(err, t)),
  });

  const resetMutation = useMutation({
    mutationFn: () => resetUserPasswordApi(resetTarget!._id, newPassword),
    onSuccess: () => closeResetModal(),
    onError: (err) => setResetError(translateApiError(err, t)),
  });

  function closeCreateModal(): void {
    setIsCreateModalOpen(false);
    setCreateForm(EMPTY_FORM);
    setCreateError(null);
  }

  function closeResetModal(): void {
    setResetTarget(null);
    setNewPassword('');
    setResetError(null);
  }

  function handleCreateSubmit(e: React.FormEvent): void {
    e.preventDefault();
    createMutation.mutate(createForm);
  }

  function handleResetSubmit(e: React.FormEvent): void {
    e.preventDefault();
    if (newPassword.length < 8) {
      setResetError(t('passwordTooShort'));
      return;
    }
    resetMutation.mutate();
  }

  function isSelf(targetId: string): boolean {
    return currentUser?.id === targetId;
  }

  function handleDelete(user: AdminUser): void {
    if (window.confirm(t('confirmDeleteUser'))) {
      deactivateMutation.mutate(user._id);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('adminUsersTitle')}
          </h1>
        </div>
        <Button variant="primary" onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-4 h-4" />
          {t('newUserButton')}
        </Button>
      </div>

      {listError && <ErrorAlert message={listError} onDismiss={() => setListError(null)} />}

      {isLoading && (
        <div className="flex justify-center py-10">
          <Spinner size="lg" />
        </div>
      )}

      {isError && <ErrorAlert message={t('failedLoadUsers')} />}

      {users && users.length === 0 && (
        <p className="text-center text-gray-400 dark:text-gray-500 py-10">{t('noUsersYet')}</p>
      )}

      {users && users.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
                <th className="py-2 px-4">{t('colEmail')}</th>
                <th className="py-2 px-4">{t('colRole')}</th>
                <th className="py-2 px-4">{t('colStatus')}</th>
                <th className="py-2 px-4">{t('colDate')}</th>
                <th className="py-2 px-4">{t('colActions')}</th>
              </tr>
            </thead>
            <tbody className="text-gray-900 dark:text-gray-100">
              {users.map((user) => {
                const self = isSelf(user._id);
                return (
                  <tr key={user._id} className="border-b dark:border-gray-700 last:border-0">
                    <td className="py-2 px-4">{user.email}</td>
                    <td className="py-2 px-4">
                      {user.role === 'admin' ? t('roleAdmin') : t('roleCashier')}
                    </td>
                    <td className="py-2 px-4">
                      <Badge variant={user.isActive ? 'success' : 'neutral'}>
                        {user.isActive ? t('statusActive') : t('statusInactive')}
                      </Badge>
                    </td>
                    <td className="py-2 px-4">{formatDate(user.createdAt)}</td>
                    <td className="py-2 px-4">
                      <div className="flex gap-2">
                        <span title={self ? t('selfActionTooltip') : undefined}>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={self}
                            isLoading={
                              statusMutation.isPending &&
                              statusMutation.variables?.userId === user._id
                            }
                            onClick={() =>
                              statusMutation.mutate({ userId: user._id, isActive: !user.isActive })
                            }
                          >
                            {user.isActive ? t('blockButton') : t('activateButton')}
                          </Button>
                        </span>
                        <Button variant="ghost" size="sm" onClick={() => setResetTarget(user)}>
                          {t('resetPasswordButton')}
                        </Button>
                        <span title={self ? t('selfActionTooltip') : undefined}>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={self}
                            isLoading={
                              deactivateMutation.isPending && deactivateMutation.variables === user._id
                            }
                            onClick={() => handleDelete(user)}
                          >
                            {t('deactivateButton')}
                          </Button>
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={isCreateModalOpen} onClose={closeCreateModal} title={t('createUserTitle')}>
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Input
            label={t('emailLabel')}
            type="email"
            value={createForm.email}
            onChange={(e) => setCreateForm((f) => ({ ...f, email: e.target.value }))}
            required
          />
          <PasswordInput
            label={t('passwordLabel')}
            value={createForm.password}
            onChange={(e) => setCreateForm((f) => ({ ...f, password: e.target.value }))}
            minLength={8}
            required
          />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
              {t('colRole')}
            </label>
            <select
              value={createForm.role}
              onChange={(e) => setCreateForm((f) => ({ ...f, role: e.target.value as UserRole }))}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="cashier">{t('roleCashier')}</option>
              <option value="admin">{t('roleAdmin')}</option>
            </select>
          </div>

          {createError && <ErrorAlert message={createError} onDismiss={() => setCreateError(null)} />}

          <div className="flex gap-3">
            <Button type="submit" variant="primary" fullWidth isLoading={createMutation.isPending}>
              {t('saveButton')}
            </Button>
            <Button type="button" variant="secondary" onClick={closeCreateModal}>
              {t('cancelButton')}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={resetTarget !== null}
        onClose={closeResetModal}
        title={`${t('resetPasswordModalTitle')} — ${resetTarget?.email ?? ''}`}
      >
        <form onSubmit={handleResetSubmit} className="space-y-4">
          <PasswordInput
            label={t('newPasswordLabel')}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={8}
            required
          />

          {resetError && <ErrorAlert message={resetError} onDismiss={() => setResetError(null)} />}

          <div className="flex gap-3">
            <Button type="submit" variant="primary" fullWidth isLoading={resetMutation.isPending}>
              {t('saveButton')}
            </Button>
            <Button type="button" variant="secondary" onClick={closeResetModal}>
              {t('cancelButton')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
