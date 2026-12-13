import { AuthProvider } from './AuthContext';
import { CartProvider } from './CartContext';
import { ProductsProvider } from './ProductsContext';
import { ThemeProvider } from './ThemeContext';
import { ToastProvider } from './ToastContext';
import { WishlistProvider } from './WishlistContext';

/** One place that composes every provider (also reused by the test utilities). */
export default function AppProviders({ children }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <ProductsProvider>
          <AuthProvider>
            <WishlistProvider>
              <CartProvider>{children}</CartProvider>
            </WishlistProvider>
          </AuthProvider>
        </ProductsProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
