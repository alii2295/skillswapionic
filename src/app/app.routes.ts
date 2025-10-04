import { Routes } from '@angular/router';
import { authGuard, publicGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage),
    canActivate: [publicGuard]
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.page').then(m => m.RegisterPage)
  },
  {
    path: 'tabs',
    loadChildren: () => import('./pages/tabs/tabs.routes').then(m => m.routes),
    canActivate: [authGuard]
  },
  {
    path: 'skill-detail/:id',
    loadComponent: () => import('./pages/skill-detail/skill-detail.page').then(m => m.SkillDetailPage),
    canActivate: [authGuard]
  },
  {
    path: 'validate-qr/:id',
    loadComponent: () => import('./pages/validate-qr/validate-qr.page').then(m => m.ValidateQrPage),
    canActivate: [authGuard]
  }
];