import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { SiteSettings } from '../models';

export const DEFAULT_SETTINGS: SiteSettings = {
  id: 'default',
  team_name: 'SKYNET',
  master_degree_name: 'Maestría en IA',
  university: 'Universidad XYZ',
  slogan: 'Innovando el futuro',
  history: null,
  about: null,
  objectives: null,
  mission: null,
  vision: null,
  contact_email: null,
  logo_url: null
};

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  private supabaseService = inject(SupabaseService);

  async getSiteSettings(): Promise<SiteSettings> {
    const { data, error } = await this.supabaseService.client
      .from('site_settings')
      .select('*')
      .single();

    if (error) return DEFAULT_SETTINGS;
    return data || DEFAULT_SETTINGS;
  }
}
