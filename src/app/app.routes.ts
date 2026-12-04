// The three screens. Each one is downloaded only when its route is opened.
import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'applications' },
  {
    path: 'applications',
    title: 'Applications · DMI Finance',
    loadComponent: () => import('./features/loan-tracker/loan-list').then((m) => m.LoanList),
  },
  {
    path: 'kyb',
    title: 'Verify your KYB · DMI Finance',
    loadComponent: () => import('./features/kyb/verify-kyb').then((m) => m.VerifyKyb),
  },
  {
    path: 'dashboard',
    title: 'Dashboard · DMI Finance',
    loadComponent: () => import('./features/leads/leads-dashboard').then((m) => m.LeadsDashboard),
  },
  { path: '**', redirectTo: 'applications' },
];
