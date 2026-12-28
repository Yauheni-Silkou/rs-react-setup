import type { JSX } from 'react';
import { NavLink, Outlet } from 'react-router';
import { CartSummary } from '../features/cart/CartSummary';
import { ThemeToggle } from '../features/theme/ThemeToggle';

export function Layout(): JSX.Element {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="app-header__brand-group">
            <NavLink to="/" className="brand-logo">
              Mini-shop
            </NavLink>
            <nav className="main-nav" aria-label="Main navigation">
              <NavLink
                to="/"
                end
                className={({ isActive }) => (isActive ? 'nav-link nav-link--active' : 'nav-link')}
              >
                Catalog
              </NavLink>
              <NavLink
                to="/cart"
                className={({ isActive }) => (isActive ? 'nav-link nav-link--active' : 'nav-link')}
              >
                Cart
              </NavLink>
            </nav>
          </div>

          <div className="app-header__controls">
            <ThemeToggle />
            <CartSummary />
          </div>
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
