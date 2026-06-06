import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SupabaseService } from '../../../core/services/supabase.service';
import { Profile } from '../../../core/models';

@Component({
  selector: 'app-admin-integrantes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-integrantes.component.html'
})
export class AdminIntegrantesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private supabase = inject(SupabaseService);

  profiles = signal<Profile[]>([]);
  isLoading = signal(true);
  
  showModal = signal(false);
  editingProfile = signal<Profile | null>(null);
  isSaving = signal(false);
  
  photoFile: File | null = null;
  photoPreview: string | null = null;
  isUploading = signal(false);

  profileForm = this.fb.group({
    first_name: ['', Validators.required],
    last_name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    career: ['', Validators.required],
    specialty: ['', Validators.required],
    role: ['', Validators.required],
    biography: [''],
    linkedin: [''],
    github: [''],
    portfolio: ['']
  });

  ngOnInit() {
    this.loadProfiles();
  }

  async loadProfiles() {
    this.isLoading.set(true);
    try {
      const { data, error } = await this.supabase.client
        .from('profiles')
        .select('*')
        .order('created_at');
      if (error) throw error;
      this.profiles.set(data as Profile[]);
    } catch (e) {
      console.error(e);
    } finally {
      this.isLoading.set(false);
    }
  }

  openCreate() {
    this.editingProfile.set(null);
    this.photoFile = null;
    this.photoPreview = null;
    this.profileForm.reset();
    this.showModal.set(true);
  }

  openEdit(profile: Profile) {
    this.editingProfile.set(profile);
    this.photoFile = null;
    this.photoPreview = profile.photo_url ?? null;
    this.profileForm.patchValue({
      first_name: profile.first_name,
      last_name: profile.last_name,
      email: profile.email,
      career: profile.career,
      specialty: profile.specialty,
      role: profile.role,
      biography: profile.biography,
      linkedin: profile.linkedin,
      github: profile.github,
      portfolio: profile.portfolio
    });
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
  }

  onPhotoSelect(event: any) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("La imagen no puede superar los 5 MB.");
      return;
    }
    this.photoFile = file;
    this.photoPreview = URL.createObjectURL(file);
  }

  removePhoto() {
    this.photoFile = null;
    this.photoPreview = null;
  }

  async uploadPhoto(profileId: string): Promise<string | null> {
    if (!this.photoFile) return null;
    this.isUploading.set(true);
    
    const ext = this.photoFile.name.split('.').pop();
    const path = `${profileId}.${ext}`;
    
    const { error } = await this.supabase.client.storage
      .from('avatars')
      .upload(path, this.photoFile, { upsert: true });
      
    if (error) {
      console.error(error);
      this.isUploading.set(false);
      return null;
    }
    
    const { data } = this.supabase.client.storage.from('avatars').getPublicUrl(path);
    this.isUploading.set(false);
    return data.publicUrl;
  }

  slugify(text: string): string {
    return text.toString().toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '');
  }

  async onSubmit() {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    
    this.isSaving.set(true);
    try {
      const data = this.profileForm.value;
      const currentEdit = this.editingProfile();
      
      if (currentEdit) {
        let photo_url = currentEdit.photo_url;
        if (this.photoFile) {
          const url = await this.uploadPhoto(currentEdit.id);
          if (url) photo_url = url;
        }
        const { error } = await this.supabase.client
          .from('profiles')
          .update({ ...data, photo_url })
          .eq('id', currentEdit.id);
        if (error) throw error;
      } else {
        const slug = this.slugify(`${data.first_name} ${data.last_name}`);
        const { data: created, error } = await this.supabase.client
          .from('profiles')
          .insert({ ...data, slug, photo_url: null })
          .select()
          .single();
          
        if (error) throw error;
        
        if (this.photoFile && created) {
          const url = await this.uploadPhoto(created.id);
          if (url) {
            await this.supabase.client.from('profiles').update({ photo_url: url }).eq('id', created.id);
          }
        }
      }
      this.closeModal();
      this.loadProfiles();
    } catch (e) {
      console.error(e);
      alert("Error al guardar integrante.");
    } finally {
      this.isSaving.set(false);
    }
  }

  async deleteProfile(profile: Profile) {
    if (!confirm(`¿Eliminar a ${profile.first_name} ${profile.last_name}?`)) return;
    
    try {
      if (profile.photo_url) {
        const path = profile.photo_url.split('/avatars/').pop();
        if (path) await this.supabase.client.storage.from('avatars').remove([path]);
      }
      const { error } = await this.supabase.client.from('profiles').delete().eq('id', profile.id);
      if (error) throw error;
      this.loadProfiles();
    } catch (e) {
      console.error(e);
      alert("Error al eliminar integrante.");
    }
  }

  getInitials(first: string, last: string): string {
    return `${first?.charAt(0) || ''}${last?.charAt(0) || ''}`.toUpperCase();
  }
}
