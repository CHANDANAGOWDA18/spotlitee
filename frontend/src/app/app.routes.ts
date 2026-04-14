import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'register', pathMatch: 'full' },
  
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'home',
    loadComponent: () =>
      import('./pages/home/home.component').then(m => m.HomeComponent),
    canActivate: [authGuard]
  },
  {
    path: 'booking',
    loadComponent: () =>
      import('./pages/booking/booking.component').then(m => m.BookingComponent)
  },
  {
    path: 'profile',
    loadComponent: () =>
      import('./pages/profile/profile.component').then(m => m.ProfileComponent)
  },
  {
    path: 'payment',
    loadComponent: () =>
      import('./pages/payment/payment.component').then(m => m.PaymentComponent)
  },
  {
    path: 'booking-success',
    loadComponent: () =>
      import('./pages/booking-success/booking-success.component').then(m => m.BookingSuccessComponent)
  }
];
