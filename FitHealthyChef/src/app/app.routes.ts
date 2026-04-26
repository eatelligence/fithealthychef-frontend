import { Routes } from '@angular/router';
import {moderatorAdminGuard} from "./core/guards/moderator-admin.guard";
import {authGuard} from "./core/guards/auth.guard";

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./features/home/pages/home/home.page').then((m) => m.HomePage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/pages/login/login.page').then( m => m.LoginPage)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/pages/register/register.page').then( m => m.RegisterPage)
  },
  {
    path: 'account',
    canActivate: [authGuard],
    loadComponent: () => import('./features/auth/pages/account/account.page').then( m => m.AccountPage)
  },
  {
    path: 'account-disabled',
    loadComponent: () => import('./features/auth/pages/account-disabled/account-disabled.page').then( m => m.AccountDisabledPage)
  },
  {
    path: 'product-detail/:slug',
    loadComponent: () => import('./features/products/pages/product-detail/product-detail.page').then( m => m.ProductDetailPage)
  },
  {
    path: 'products-list',
    loadComponent: () => import('./features/products/pages/products-list/products-list.page').then( m => m.ProductsListPage)
  },
  {
    path: 'meal-plan',
    loadComponent: () => import('./features/meal-plan/pages/meal-plan/meal-plan.page').then( m => m.MealPlanPage)
  },
  {
    path: 'cart',
    canActivate: [authGuard],
    loadComponent: () => import('./features/cart/pages/cart/cart.page').then( m => m.CartPage)
  },
  {
    path: 'admin/database',
    canActivate: [moderatorAdminGuard],
    loadComponent: () => import('./features/admin/pages/admin-database/admin-database.page').then( m => m.AdminDatabasePage)
  },
  {
    path: 'admin/users',
    canActivate: [moderatorAdminGuard],
    loadComponent: () => import('./features/admin/pages/admin-users/admin-users.page').then( m => m.AdminUsersPage)
  },
  {
    path: 'shop',
    loadComponent: () => import('./features/shop/pages/shop/shop.page').then( m => m.ShopPage)
  },
  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () => import('./features/checkout/pages/checkout/checkout.page').then( m => m.CheckoutPage)
  },
  {
    path: 'orders',
    canActivate: [authGuard],
    loadComponent: () => import('./features/orders/pages/orders/orders.page').then( m => m.OrdersPage)
  },
  {
    path: 'admin/orders',
    canActivate: [moderatorAdminGuard],
    loadComponent: () => import('./features/orders/pages/admin-orders/admin-orders.page').then( m => m.AdminOrdersPage)
  },
  {
    path: '**',
    loadComponent: () => import('./features/misc/pages/not-found/not-found.page').then(m => m.NotFoundPage)
  }
];
