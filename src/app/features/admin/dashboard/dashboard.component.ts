import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SupabaseService } from '../../../core/services/supabase.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  private supabase = inject(SupabaseService);

  stats = signal({ profiles: 0, projects: 0, lines: 0, messages: 0 });
  isLoading = signal(true);

  async ngOnInit() {
    try {
      const [profiles, projects, lines, messages] = await Promise.all([
        this.supabase.client.from('profiles').select('id', { count: 'exact', head: true }),
        this.supabase.client.from('projects').select('id', { count: 'exact', head: true }),
        this.supabase.client.from('research_lines').select('id', { count: 'exact', head: true }),
        this.supabase.client.from('contact_messages').select('id', { count: 'exact', head: true })
      ]);

      this.stats.set({
        profiles: profiles.count ?? 0,
        projects: projects.count ?? 0,
        lines: lines.count ?? 0,
        messages: messages.count ?? 0
      });
    } catch (e) {
      console.error(e);
    } finally {
      this.isLoading.set(false);
    }
  }
}
