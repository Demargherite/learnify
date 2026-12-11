
import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';

export const routes: Routes = [

  // Authentication
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./components/login/login')
        .then(m => m.Login)
  },

  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./components/register/register')
        .then(m => m.Register)
  },

  // Main application
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./components/dashboard/dashboard')
        .then(m => m.Dashboard)
  },

  {
    path: 'sessions',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./components/learning-sessions/learning-sessions')
        .then(m => m.LearningSessions)
  },

  {
    path: 'notes',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./components/learning-notes/learning-notes')
        .then(m => m.LearningNotes)
  },

  {
    path: 'progress',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./components/progress/progress')
        .then(m => m.Progress)
  },

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: '**',
    redirectTo: 'login'
  }

];
