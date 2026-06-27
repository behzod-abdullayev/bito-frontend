import { Minus, Plus, Trash2 } from 'lucide-react';
import { CartItem as CartItemType } from '../../types';
import { formatCurrency } from '../../utils/format';
import { Button } from '../ui/Button';

interface CartItemProps {
  item: CartItemType;
  onRemove: (productId: string) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
}

export function CartItem({ item, onRemove, onUpdateQuantity }: CartItemProps) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
      <span className="flex-1 text-sm font-medium text-gray-900 dark:text-gray-100">{item.name}</span>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
          aria-label="Decrease quantity"
        >
          <Minus className="w-3.5 h-3.5" />
        </Button>
        <span className="w-8 text-center text-sm text-gray-900 dark:text-gray-100">{item.quantity}</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
          aria-label="Increase quantity"
        >
          <Plus className="w-3.5 h-3.5" />
        </Button>
      </div>

      <span className="text-sm font-semibold w-20 text-right text-gray-900 dark:text-gray-100">
        {formatCurrency(item.displayPrice * item.quantity)}
      </span>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => onRemove(item.productId)}
        aria-label="Remove item"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </Button>
    </div>
  );
}
