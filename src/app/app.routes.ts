import { Routes } from '@angular/router';
import { PublicLayoutComponent } from './core/layout/public-layout/public-layout.component';
import { authGuard } from './core/guards/auth.guard';
import { publicGuard } from './core/guards/public.guard';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./features/public/home/home.component').then(m => m.HomeComponent)
      },
      {
        path: 'proyectos',
        loadComponent: () => import('./features/public/proyectos/proyectos.component').then(m => m.ProyectosComponent)
      },
      {
        path: 'equipo',
        loadComponent: () => import('./features/public/equipo/equipo.component').then(m => m.EquipoComponent)
      },
      {
        path: 'lineas-investigacion',
        loadComponent: () => import('./features/public/lineas-investigacion/lineas-investigacion.component').then(m => m.LineasInvestigacionComponent)
      },
      {
        path: 'contacto',
        loadComponent: () => import('./features/public/contacto/contacto.component').then(m => m.ContactoComponent)
      }
    ]
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent),
    canActivate: [publicGuard]
  },
  {
    path: 'admin',
    loadComponent: () => import('./core/layout/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/admin/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'contacto',
        loadComponent: () => import('./features/admin/contacto/admin-contacto.component').then(m => m.AdminContactoComponent)
      },
      {
        path: 'configuracion',
        loadComponent: () => import('./features/admin/configuracion/admin-configuracion.component').then(m => m.AdminConfiguracionComponent)
      },
      {
        path: 'integrantes',
        loadComponent: () => import('./features/admin/integrantes/admin-integrantes.component').then(m => m.AdminIntegrantesComponent)
      },
      {
        path: 'proyectos',
        loadComponent: () => import('./features/admin/proyectos/admin-proyectos.component').then(m => m.AdminProyectosComponent)
      },
      {
        path: 'lineas',
        loadComponent: () => import('./features/admin/lineas/admin-lineas.component').then(m => m.AdminLineasComponent)
      }
    ]
  }
];
