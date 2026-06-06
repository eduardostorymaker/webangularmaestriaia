import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProfilesService } from '../../../core/services/profiles.service';
import { Profile } from '../../../core/models';

@Component({
  selector: 'app-equipo',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './equipo.component.html'
})
export class EquipoComponent implements OnInit {
  private profilesService = inject(ProfilesService);
  
  profiles = signal<Profile[]>([]);
  isLoading = signal(true);

  ngOnInit() {
    this.loadData();
  }

  async loadData() {
    try {
      const p = await this.profilesService.getProfiles();
      this.profiles.set(p);
    } catch (e) {
      console.error(e);
      // Fallback a mock data si falla
      this.profiles.set([
        { id: '1', slug: 'john-doe', first_name: 'John', last_name: 'Doe', specialty: 'AI Researcher', role: 'Director', photo_url: null, linkedin: null, github: null, portfolio: null, email: '', career: '', biography: null, created_at: '', updated_at: '', skills: [{ id: '1', name: 'Machine Learning' }, { id: '2', name: 'Python' }] },
        { id: '2', slug: 'jane-smith', first_name: 'Jane', last_name: 'Smith', specialty: 'Data Scientist', role: 'Investigadora', photo_url: null, linkedin: null, github: null, portfolio: null, email: '', career: '', biography: null, created_at: '', updated_at: '', skills: [{ id: '3', name: 'Data Analysis' }, { id: '4', name: 'R' }] }
      ]);
    } finally {
      this.isLoading.set(false);
    }
  }

  getInitials(first: string, last: string): string {
    return `${first?.charAt(0) || ''}${last?.charAt(0) || ''}`.toUpperCase();
  }
}
