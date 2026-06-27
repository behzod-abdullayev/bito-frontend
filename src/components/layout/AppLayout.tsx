import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { CartDrawer } from '../cart/CartDrawer';

export function AppLayout() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar onCartToggle={() => setIsCartOpen((prev) => !prev)} />
      <main className="max-w-7xl mx-auto px-4 py-8 print:p-0 print:max-w-none">
        <Outlet />
      </main>
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}
