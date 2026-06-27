import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Package, Plus } from 'lucide-react';
import {
  fetchAdminProductsApi,
  createAdminProductApi,
  updateAdminProductApi,
  deactivateAdminProductApi,
} from '../api/adminProducts.api';
import { fetchAdminCategoriesApi, createCategoryApi } from '../api/adminCategories.api';
import { useLanguage } from '../context/LanguageContext';
import { formatCurrency, translateApiError } from '../utils/format';
import { AdminProduct, ProductFormInput } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { Modal } from '../components/ui/Modal';
import { CategoryFormModal } from '../components/admin/CategoryFormModal';
import { AdminCategoriesSection } from '../components/admin/AdminCategoriesSection';

const EMPTY_FORM: ProductFormInput = {
  name: '',
  sku: '',
  price: 0,
  costPrice: 0,
  stock: 0,
  category: '',
};

type Tab = 'products' | 'categories';

export function AdminProductsPage() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>('products');
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [form, setForm] = useState<ProductFormInput>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [isNewCategoryModalOpen, setIsNewCategoryModalOpen] = useState(false);
  const [newCategoryError, setNewCategoryError] = useState<string | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-products', page],
    queryFn: () => fetchAdminProductsApi({ page, limit: 20 }),
  });

  const { data: categories } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: fetchAdminCategoriesApi,
  });

  function invalidateProductCaches(): void {
    queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    queryClient.invalidateQueries({ queryKey: ['products'] });
    queryClient.invalidateQueries({ queryKey: ['categories'] });
  }

  const createMutation = useMutation({
    mutationFn: (input: ProductFormInput) =>
      createAdminProductApi({ ...input, category: input.category || undefined }),
    onSuccess: () => {
      invalidateProductCaches();
      closeModal();
    },
    onError: (err) => setFormError(translateApiError(err, t)),
  });

  const updateMutation = useMutation({
    mutationFn: (input: ProductFormInput) =>
      updateAdminProductApi(editingProduct!._id, { ...input, category: input.category || null }),
    onSuccess: () => {
      invalidateProductCaches();
      closeModal();
    },
    onError: (err) => setFormError(translateApiError(err, t)),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: string) => deactivateAdminProductApi(id),
    onSuccess: () => invalidateProductCaches(),
  });

  const createCategoryMutation = useMutation({
    mutationFn: (name: string) => createCategoryApi(name),
    onSuccess: (category) => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setForm((f) => ({ ...f, category: category._id }));
      setIsNewCategoryModalOpen(false);
      setNewCategoryError(null);
    },
    onError: (err) => setNewCategoryError(translateApiError(err, t)),
  });

  function openCreateModal(): void {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setIsModalOpen(true);
  }

  function openEditModal(product: AdminProduct): void {
    setEditingProduct(product);
    setForm({
      name: product.name,
      sku: product.sku,
      price: product.price,
      costPrice: product.costPrice,
      stock: product.stock,
      category: product.category ?? '',
    });
    setFormError(null);
    setIsModalOpen(true);
  }

  function closeModal(): void {
    setIsModalOpen(false);
    setEditingProduct(null);
  }

  function handleSubmit(e: React.FormEvent): void {
    e.preventDefault();
    if (editingProduct) {
      updateMutation.mutate(form);
    } else {
      createMutation.mutate(form);
    }
  }

  function handleDeactivate(productId: string): void {
    if (window.confirm(t('confirmDeactivateProduct'))) {
      deactivateMutation.mutate(productId);
    }
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Package className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {t('adminProductsTitle')}
        </h1>
      </div>

      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
        {(['products', 'categories'] as Tab[]).map((value) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === value
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            {value === 'products' ? t('adminTabProducts') : t('adminTabCategories')}
          </button>
        ))}
      </div>

      {tab === 'categories' && <AdminCategoriesSection />}

      {tab === 'products' && (
        <>
          <div className="flex items-center justify-end">
            <Button variant="primary" onClick={openCreateModal}>
              <Plus className="w-4 h-4" />
              {t('newProductButton')}
            </Button>
          </div>

          {isLoading && (
            <div className="flex justify-center py-10">
              <Spinner size="lg" />
            </div>
          )}

          {isError && <ErrorAlert message={t('failedLoadAdminProducts')} />}

          {data && data.data.length === 0 && (
            <p className="text-center text-gray-400 dark:text-gray-500 py-10">{t('noAdminProducts')}</p>
          )}

          {data && data.data.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 dark:text-gray-400 border-b dark:border-gray-700">
                    <th className="py-2 px-4">{t('colName')}</th>
                    <th className="py-2 px-4">{t('colSku')}</th>
                    <th className="py-2 px-4">{t('colCategoryName')}</th>
                    <th className="py-2 px-4">{t('colPrice')}</th>
                    <th className="py-2 px-4">{t('colCostPrice')}</th>
                    <th className="py-2 px-4">{t('colStock')}</th>
                    <th className="py-2 px-4">{t('colStatus')}</th>
                    <th className="py-2 px-4">{t('colActions')}</th>
                  </tr>
                </thead>
                <tbody className="text-gray-900 dark:text-gray-100">
                  {data.data.map((product) => (
                    <tr key={product._id} className="border-b dark:border-gray-700 last:border-0">
                      <td className="py-2 px-4">{product.name}</td>
                      <td className="py-2 px-4 font-mono text-xs">{product.sku}</td>
                      <td className="py-2 px-4">{product.categoryName ?? '—'}</td>
                      <td className="py-2 px-4">{formatCurrency(product.price)}</td>
                      <td className="py-2 px-4">{formatCurrency(product.costPrice)}</td>
                      <td className="py-2 px-4">{product.stock}</td>
                      <td className="py-2 px-4">
                        <Badge variant={product.isActive ? 'success' : 'neutral'}>
                          {product.isActive ? t('statusActive') : t('statusInactive')}
                        </Badge>
                      </td>
                      <td className="py-2 px-4 flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => openEditModal(product)}>
                          {t('editButton')}
                        </Button>
                        {product.isActive && (
                          <Button
                            variant="danger"
                            size="sm"
                            isLoading={
                              deactivateMutation.isPending &&
                              deactivateMutation.variables === product._id
                            }
                            onClick={() => handleDeactivate(product._id)}
                          >
                            {t('deactivateButton')}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {data?.pagination && data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-6">
              <Button variant="secondary" onClick={() => setPage((p) => p - 1)} disabled={page === 1}>
                {t('previous')}
              </Button>
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {t('pageOf', { page, total: data.pagination.totalPages })}
              </span>
              <Button
                variant="secondary"
                onClick={() => setPage((p) => p + 1)}
                disabled={!data.pagination.hasNext}
              >
                {t('next')}
              </Button>
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingProduct ? t('editProductTitle') : t('createProductTitle')}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={t('productNameLabel')}
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <Input
            label={t('productSkuLabel')}
            value={form.sku}
            onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label={t('productPriceLabel')}
              type="number"
              min={0}
              step="0.01"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
              required
            />
            <Input
              label={t('productCostPriceLabel')}
              type="number"
              min={0}
              step="0.01"
              value={form.costPrice}
              onChange={(e) => setForm((f) => ({ ...f, costPrice: Number(e.target.value) }))}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label={t('productStockLabel')}
              type="number"
              min={0}
              step="1"
              value={form.stock}
              onChange={(e) => setForm((f) => ({ ...f, stock: Number(e.target.value) }))}
              required
            />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                {t('productCategoryLabel')}
              </label>
              <select
                value={form.category ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">{t('selectCategoryPlaceholder')}</option>
                {categories?.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setIsNewCategoryModalOpen(true)}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline self-start"
              >
                {t('addNewCategoryLink')}
              </button>
            </div>
          </div>

          {formError && <ErrorAlert message={formError} onDismiss={() => setFormError(null)} />}

          <div className="flex gap-3">
            <Button type="submit" variant="primary" fullWidth isLoading={isSaving}>
              {t('saveButton')}
            </Button>
            <Button type="button" variant="secondary" onClick={closeModal}>
              {t('cancelButton')}
            </Button>
          </div>
        </form>
      </Modal>

      <CategoryFormModal
        isOpen={isNewCategoryModalOpen}
        onClose={() => setIsNewCategoryModalOpen(false)}
        title={t('createCategoryTitle')}
        isSaving={createCategoryMutation.isPending}
        error={newCategoryError}
        onSubmit={(name) => createCategoryMutation.mutate(name)}
        onDismissError={() => setNewCategoryError(null)}
      />
    </div>
  );
}
