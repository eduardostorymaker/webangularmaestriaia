import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Project } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ProjectsService {
  private supabaseService = inject(SupabaseService);

  async getProjects(): Promise<Project[]> {
    const { data, error } = await this.supabaseService.client
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async getFeaturedProjects(limit = 3): Promise<Project[]> {
    const { data, error } = await this.supabaseService.client
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }
}
