import { NavLink } from 'react-router-dom';
import { ShoppingCart, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { Language, LANGUAGE_LABELS } from '../../i18n/translations';
import { Button } from '../ui/Button';

interface NavbarProps {
  onCartToggle: () => void;
}

const LANGUAGES: Language[] = ['uz', 'ru', 'en'];

export function Navbar({ onCartToggle }: NavbarProps) {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? 'text-blue-600 dark:text-blue-400 font-semibold text-sm'
      : 'text-gray-600 dark:text-gray-300 text-sm';

  return (
    <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm px-4 py-3 print:hidden">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <span className="text-xl font-bold text-blue-600 dark:text-blue-400">BITO POS</span>

        <div className="flex items-center gap-6">
          <NavLink to="/catalog" className={linkClass}>
            {t('navCatalog')}
          </NavLink>
          <NavLink to="/orders" className={linkClass}>
            {t('navOrders')}
          </NavLink>
          {user?.role === 'admin' && (
            <>
              <NavLink to="/reports" className={linkClass}>
                {t('navReports')}
              </NavLink>
              <NavLink to="/admin/products" className={linkClass}>
                {t('navAdminProducts')}
              </NavLink>
              <NavLink to="/admin/users" className={linkClass}>
                {t('navAdminUsers')}
              </NavLink>
            </>
          )}
        </div>

        <div className="flex items-center gap-4">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            aria-label="Language"
            className="text-xs rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang.toUpperCase()} ({LANGUAGE_LABELS[lang]})
              </option>
            ))}
          </select>

          <button
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-white"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <button onClick={onCartToggle} className="relative" aria-label="Toggle cart">
            <ShoppingCart className="w-6 h-6 text-gray-700 dark:text-gray-200" />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </button>
          <NavLink
            to="/profile"
            className="text-sm text-gray-500 dark:text-gray-400 hover:underline"
            title={t('navProfile')}
          >
            {user?.email}
          </NavLink>
          <Button variant="ghost" size="sm" onClick={logout}>
            <LogOut className="w-4 h-4" />
            {t('logout')}
          </Button>
        </div>
      </div>
    </nav>
  );
}
