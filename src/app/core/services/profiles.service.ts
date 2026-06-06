import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Profile } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ProfilesService {
  private supabaseService = inject(SupabaseService);

  async getProfiles(): Promise<Profile[]> {
    const { data, error } = await this.supabaseService.client
      .from('profiles')
      .select('*, profile_skills(skill_id, skills(id, name))')
      .order('created_at', { ascending: true });

    if (error) throw error;
    return (data || []).map(this.normalizeProfile);
  }

  async getProfileBySlug(slug: string): Promise<Profile | null> {
    const { data, error } = await this.supabaseService.client
      .from('profiles')
      .select('*, profile_skills(skill_id, skills(id, name))')
      .eq('slug', slug)
      .single();

    if (error) return null;
    return this.normalizeProfile(data);
  }

  async getFeaturedProfiles(limit = 4): Promise<Partial<Profile>[]> {
    const { data, error } = await this.supabaseService.client
      .from('profiles')
      .select('id, slug, first_name, last_name, specialty, role, photo_url')
      .order('created_at', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  private normalizeProfile(raw: any): Profile {
    const skills = Array.isArray(raw.profile_skills)
      ? raw.profile_skills
          .map((ps: any) => {
            const skill = ps.skills;
            return skill ? { id: skill.id as string, name: skill.name as string } : null;
          })
          .filter(Boolean)
      : [];

    return { ...raw, skills } as Profile;
  }
}
