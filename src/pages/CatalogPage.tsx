import { useEffect, useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { fetchProducts, fetchCategoriesApi, ProductSortField, SortDirection } from '../api/products.api';
import { useDebounce } from '../hooks/useDebounce';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { Product } from '../types';
import { TranslationKey } from '../i18n/translations';
import { SearchBar } from '../components/products/SearchBar';
import { ProductGrid } from '../components/products/ProductGrid';
import { CategoryFilter } from '../components/products/CategoryFilter';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { Button } from '../components/ui/Button';

const SORT_OPTIONS: { value: string; labelKey: TranslationKey; sortBy: ProductSortField; sortDir: SortDirection }[] = [
  { value: 'createdAt-desc', labelKey: 'sortNewest', sortBy: 'createdAt', sortDir: 'desc' },
  { value: 'name-asc', labelKey: 'sortNameAsc', sortBy: 'name', sortDir: 'asc' },
  { value: 'name-desc', labelKey: 'sortNameDesc', sortBy: 'name', sortDir: 'desc' },
  { value: 'price-asc', labelKey: 'sortPriceAsc', sortBy: 'price', sortDir: 'asc' },
  { value: 'price-desc', labelKey: 'sortPriceDesc', sortBy: 'price', sortDir: 'desc' },
  { value: 'stock-desc', labelKey: 'sortStockDesc', sortBy: 'stock', sortDir: 'desc' },
];

export function CatalogPage() {
  const { t } = useLanguage();
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState<string | null>(null);
  const [sortValue, setSortValue] = useState(SORT_OPTIONS[0].value);
  const debouncedSearch = useDebounce(searchInput, 300);

  const sortOption = SORT_OPTIONS.find((o) => o.value === sortValue) ?? SORT_OPTIONS[0];

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category, sortValue]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['products', debouncedSearch, category, sortValue, page],
    queryFn: () =>
      fetchProducts({
        search: debouncedSearch || undefined,
        category: category || undefined,
        sortBy: sortOption.sortBy,
        sortDir: sortOption.sortDir,
        page,
        limit: 12,
      }),
    placeholderData: keepPreviousData,
    staleTime: 0,
    refetchOnMount: true,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategoriesApi,
  });

  const { addItem } = useCart();
  const { showToast } = useToast();

  function handleAddToCart(product: Product): void {
    addItem(product);
    showToast(t('toastAddedToCart'));
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('catalogTitle')}</h1>

      <SearchBar
        value={searchInput}
        onChange={setSearchInput}
        placeholder={t('searchPlaceholder')}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <CategoryFilter categories={categories ?? []} selected={category} onSelect={setCategory} />

        <select
          value={sortValue}
          onChange={(e) => setSortValue(e.target.value)}
          className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {t('sortPrefix')}
              {t(option.labelKey)}
            </option>
          ))}
        </select>
      </div>

      {isError && <ErrorAlert message={t('failedLoadProducts')} />}

      <ProductGrid products={data?.data ?? []} isLoading={isLoading} onAddToCart={handleAddToCart} />

      {data?.pagination && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-6">
          <Button
            variant="secondary"
            onClick={() => setPage((p) => p - 1)}
            disabled={page === 1}
          >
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
    </div>
  );
}
