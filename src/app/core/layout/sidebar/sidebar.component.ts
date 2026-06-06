import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html'
})
export class SidebarComponent implements OnInit {
  private supabase = inject(SupabaseService);
  private router = inject(Router);

  userEmail = signal<string | null>(null);

  navItems = [
    { label: 'Dashboard', href: '/admin', icon: 'bi-grid-1x2' },
    { label: 'Integrantes', href: '/admin/integrantes', icon: 'bi-people' },
    { label: 'Proyectos', href: '/admin/proyectos', icon: 'bi-folder2-open' },
    { label: 'Líneas I+D', href: '/admin/lineas', icon: 'bi-bezier2' },
    { label: 'Mensajes', href: '/admin/contacto', icon: 'bi-chat-left-text' },
    { label: 'Configuración', href: '/admin/configuracion', icon: 'bi-gear' }
  ];

  async ngOnInit() {
    const { data } = await this.supabase.client.auth.getUser();
    if (data.user) {
      this.userEmail.set(data.user.email ?? null);
    }
  }

  async signOut() {
    await this.supabase.client.auth.signOut();
    this.router.navigate(['/login']);
  }
}
