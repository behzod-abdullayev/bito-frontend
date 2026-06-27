import { Product } from '../../types';
import { formatCurrency } from '../../utils/format';
import { useLanguage } from '../../context/LanguageContext';
import { Button } from '../ui/Button';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const { t } = useLanguage();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white">{product.name}</h3>
        <p className="text-xs text-gray-400 dark:text-gray-500">{product.sku}</p>
      </div>

      <span className="text-xs bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full self-start">
        {product.category}
      </span>

      <span className="text-lg font-bold text-gray-900 dark:text-white">{formatCurrency(product.price)}</span>

      {product.stock > 0 ? (
        <span className="text-sm text-green-600 dark:text-green-400">
          {t('inStock', { n: product.stock })}
        </span>
      ) : (
        <span className="text-sm text-red-500 dark:text-red-400">{t('outOfStock')}</span>
      )}

      <Button
        variant="primary"
        fullWidth
        onClick={() => onAddToCart(product)}
        disabled={product.stock === 0}
      >
        {t('addToCart')}
      </Button>
    </div>
  );
}
