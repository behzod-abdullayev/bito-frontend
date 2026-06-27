import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, ShoppingCart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { placeOrderApi } from '../../api/orders.api';
import { translateApiError } from '../../utils/format';
import { Button } from '../ui/Button';
import { CartItem } from './CartItem';
import { CartSummary } from './CartSummary';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, totalItems, totalDisplayPrice, removeItem, updateQuantity, clearCart } =
    useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      placeOrderApi(items.map((i) => ({ productId: i.productId, quantity: i.quantity }))),
    onSuccess: async (data) => {
      await queryClient.refetchQueries({ queryKey: ['products'], type: 'active' });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      clearCart();
      setCheckoutError(null);
      onClose();
      navigate(`/receipt/${data.orderId}`);
    },
    onError: (error) => {
      setCheckoutError(translateApiError(error, t));
    },
  });

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 transition-opacity opacity-100 print:hidden"
          onClick={onClose}
        />
      )}

      <div
        className={`fixed right-0 top-0 h-full w-96 bg-white dark:bg-gray-800 shadow-xl z-50 flex flex-col transform transition-transform duration-300 print:hidden ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t('cartTitle')}</h2>
          <Button variant="ghost" onClick={onClose} aria-label="Close cart">
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 h-full text-gray-400 dark:text-gray-500">
              <ShoppingCart className="w-12 h-12" />
              <p>{t('cartEmpty')}</p>
            </div>
          ) : (
            items.map((item) => (
              <CartItem
                key={item.productId}
                item={item}
                onRemove={removeItem}
                onUpdateQuantity={updateQuantity}
              />
            ))
          )}
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <CartSummary
            totalDisplayPrice={totalDisplayPrice}
            itemCount={totalItems}
            onCheckout={() => mutation.mutate()}
            isCheckingOut={mutation.isPending}
            checkoutError={checkoutError}
            onDismissError={() => setCheckoutError(null)}
          />
        </div>
      </div>
    </>
  );
}
