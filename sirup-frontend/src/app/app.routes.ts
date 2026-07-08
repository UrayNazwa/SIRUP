import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/login/login').then(m => m.LoginComponent)
  },
  {
    path: 'home',
    canActivate: [authGuard],
    loadComponent: () => import('./features/home/home').then(m => m.DashboardComponent),
    children: [
      { path: '', loadComponent: () => import('./features/dasbor/dasbor').then(m => m.Dasbor) },
      { path: 'project', loadComponent: () => import('./features/project/project').then(m => m.Project) },
      { path: 'email-list', loadComponent: () => import('./features/email-list/email-list').then(m => m.EmailListComponent) },
      { path: 'filter-keyword', loadComponent: () => import('./features/filter-keyword/filter-keyword').then(m => m.FilterKeywordComponent) },
      { path: 'pengaturan', loadComponent: () => import('./features/pengaturan/pengaturan').then(m => m.Pengaturan) }
    ]
  },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
