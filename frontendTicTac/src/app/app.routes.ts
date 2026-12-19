import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'products',
    pathMatch: 'full',
  },
  {
    path: 'products',
    loadComponent: () => import('./products/products.page').then(m => m.ProductsPage)
  },
  {
    path: 'products/:id',
    loadComponent: () => import('./product-detail/product-detail.page').then(m => m.ProductDetailPage)
  },
 
  {
    path: 'prodotti',
    redirectTo: 'products',
    pathMatch: 'full'
  },
  {
    path: 'prodotti/:categoriaId',
    redirectTo: 'products',
    pathMatch: 'full'
  },
  {
    path: 'dettagli-prodotto/:prodottoId',
    redirectTo: 'products',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then(m => m.LoginPage)
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register.page').then(m => m.RegisterPage)
  },
  {
    path: 'negozio',
    loadComponent: () => import('./negozio/negozio.page').then(m => m.NegozioPage)
  },
  {
    path: 'assistenza',
    loadComponent: () => import('./assistenza/assistenza.page').then(m => m.AssistenzaPage)
  },
  {
    path: 'tiktok',
    loadComponent: () => import('./tiktok/tiktok.page').then(m => m.TiktokPage)
  },
  {
    path: 'carrello',
    canActivate: [authGuard],
    loadComponent: () => import('./carrello/carrello.page').then(m => m.CarrelloPage)
  },
  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () => import('./checkout/checkout.page').then(m => m.CheckoutPage)
  },
  {
    path: 'area-personale',
    canActivate: [authGuard],
    loadComponent: () => import('./area-personale/area-personale.page').then(m => m.AreaPersonalePage)
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard], 
    loadComponent: () => import('./admin/admin.page').then(m => m.AdminPage)
  },
];
