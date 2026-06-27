import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  fetchAdminCategoriesApi,
  createCategoryApi,
  renameCategoryApi,
  deleteCategoryApi,
} from '../../api/adminCategories.api';
import { useLanguage } from '../../context/LanguageContext';
import { translateApiError } from '../../utils/format';
import { CategoryWithCount } from '../../types';
import { Button } from '../ui/Button';
import { Spinner } from '../ui/Spinner';
import { ErrorAlert } from '../ui/ErrorAlert';
import { CategoryFormModal } from './CategoryFormModal';

export function AdminCategoriesSection() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryWithCount | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  const { data: categories, isLoading, isError } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: fetchAdminCategoriesApi,
  });

  function invalidate(): void {
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    queryClient.invalidateQueries({ queryKey: ['categories'] });
    queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    queryClient.invalidateQueries({ queryKey: ['products'] });
  }

  const createMutation = useMutation({
    mutationFn: (name: string) => createCategoryApi(name),
    onSuccess: () => {
      invalidate();
      closeModal();
    },
    onError: (err) => setFormError(translateApiError(err, t)),
  });

  const renameMutation = useMutation({
    mutationFn: (name: string) => renameCategoryApi(editingCategory!._id, name),
    onSuccess: () => {
      invalidate();
      closeModal();
    },
    onError: (err) => setFormError(translateApiError(err, t)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteCategoryApi(id),
    onSuccess: () => {
      setListError(null);
      invalidate();
    },
    onError: (err) => setListError(translateApiError(err, t)),
  });

  function openCreateModal(): void {
    setEditingCategory(null);
    setFormError(null);
    setIsModalOpen(true);
  }

  function openEditModal(category: CategoryWithCount): void {
    setEditingCategory(category);
    setFormError(null);
    setIsModalOpen(true);
  }

  function closeModal(): void {
    setIsModalOpen(false);
    setEditingCategory(null);
  }

  function handleSubmit(name: string): void {
    if (editingCategory) {
      renameMutation.mutate(name);
    } else {
      createMutation.mutate(name);
    }
  }

  function handleDelete(category: CategoryWithCount): void {
    if (category.productCount > 0) return;
    if (window.confirm(t('confirmDeleteCategory'))) {
      deleteMutation.mutate(category._id);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end">
        <Button variant="primary" onClick={openCreateModal}>
          <Plus className="w-4 h-4" />
          {t('newCategoryButton')}
        </Button>
      </div>

      {listError && <ErrorAlert message={listError} onDismiss={() => setListError(null)} />}

      {isLoading && (
        <div className="flex justify-center py-10">
          <Spinner size="lg" />
        </div>
      )}

      {isError && <ErrorAlert message={t('failedLoadCategories')} />}

      {categories && categories.length === 0 && (
        <p className="text-center text-gray-400 dark:text-gray-500 py-10">{t('noCategoriesYet')}</p>
      )}

      {categories && categories.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
                <th className="py-2 px-4">#</th>
                <th className="py-2 px-4">{t('colCategoryName')}</th>
                <th className="py-2 px-4">{t('colProductCount')}</th>
                <th className="py-2 px-4">{t('colActions')}</th>
              </tr>
            </thead>
            <tbody className="text-gray-900 dark:text-gray-100">
              {categories.map((category, i) => (
                <tr key={category._id} className="border-b dark:border-gray-700 last:border-0">
                  <td className="py-2 px-4">{i + 1}</td>
                  <td className="py-2 px-4">{category.name}</td>
                  <td className="py-2 px-4">{category.productCount}</td>
                  <td className="py-2 px-4 flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => openEditModal(category)}>
                      <Pencil className="w-3.5 h-3.5" />
                      {t('editButton')}
                    </Button>
                    <span title={category.productCount > 0 ? t('categoryInUseTooltip') : undefined}>
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={category.productCount > 0}
                        isLoading={deleteMutation.isPending && deleteMutation.variables === category._id}
                        onClick={() => handleDelete(category)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {t('deactivateButton')}
                      </Button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <CategoryFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingCategory ? t('editCategoryTitle') : t('createCategoryTitle')}
        initialName={editingCategory?.name ?? ''}
        isSaving={createMutation.isPending || renameMutation.isPending}
        error={formError}
        onSubmit={handleSubmit}
        onDismissError={() => setFormError(null)}
      />
    </div>
  );
}
