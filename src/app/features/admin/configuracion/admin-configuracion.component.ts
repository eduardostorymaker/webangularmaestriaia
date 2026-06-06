import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SupabaseService } from '../../../core/services/supabase.service';
import { SiteSettings } from '../../../core/models';

@Component({
  selector: 'app-admin-configuracion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-configuracion.component.html'
})
export class AdminConfiguracionComponent implements OnInit {
  private fb = inject(FormBuilder);
  private supabase = inject(SupabaseService);

  isLoading = true;
  isSaving = false;
  successMessage = '';
  errorMessage = '';
  settingsId = '';

  configForm = this.fb.group({
    team_name: ['', Validators.required],
    contact_email: ['', [Validators.required, Validators.email]],
    slogan: [''],
    university: ['', Validators.required],
    master_degree_name: ['', Validators.required],
    about: [''],
    history: [''],
    objectives: [''],
    mission: [''],
    vision: ['']
  });

  async ngOnInit() {
    try {
      const { data, error } = await this.supabase.client
        .from('site_settings')
        .select('*')
        .limit(1)
        .single();

      if (data) {
        this.settingsId = data.id;
        this.configForm.patchValue({
          team_name: data.team_name,
          contact_email: data.contact_email,
          slogan: data.slogan,
          university: data.university,
          master_degree_name: data.master_degree_name,
          about: data.about,
          history: data.history,
          objectives: data.objectives,
          mission: data.mission,
          vision: data.vision
        });
      }
    } catch (e) {
      console.error(e);
      this.errorMessage = 'No se pudo cargar la configuración.';
    } finally {
      this.isLoading = false;
    }
  }

  async onSubmit() {
    if (this.configForm.invalid || !this.settingsId) {
      this.configForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.successMessage = '';
    this.errorMessage = '';

    try {
      const { error } = await this.supabase.client
        .from('site_settings')
        .update(this.configForm.value)
        .eq('id', this.settingsId);

      if (error) throw error;
      this.successMessage = 'Configuración actualizada exitosamente.';
    } catch (e) {
      console.error(e);
      this.errorMessage = 'Error al guardar la configuración.';
    } finally {
      this.isSaving = false;
    }
  }
}
