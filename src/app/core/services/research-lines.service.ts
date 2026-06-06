import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { ResearchLine } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ResearchLinesService {
  private supabaseService = inject(SupabaseService);

  async getResearchLines(): Promise<ResearchLine[]> {
    const { data, error } = await this.supabaseService.client
      .from('research_lines')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;
    return data || [];
  }
}
