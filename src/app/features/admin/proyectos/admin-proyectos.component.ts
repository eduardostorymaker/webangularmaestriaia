import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SupabaseService } from '../../../core/services/supabase.service';
import { Project } from '../../../core/models';

@Component({
  selector: 'app-admin-proyectos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-proyectos.component.html'
})
export class AdminProyectosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private supabase = inject(SupabaseService);

  projects = signal<Project[]>([]);
  isLoading = signal(true);
  
  showModal = signal(false);
  editingProject = signal<Project | null>(null);
  isSaving = signal(false);

  statusLabels: Record<string, string> = {
    'planificacion': 'Planificación',
    'desarrollo': 'Desarrollo',
    'produccion': 'Producción',
    'finalizado': 'Finalizado'
  };

  statusColors: Record<string, string> = {
    'planificacion': 'bg-warning text-warning',
    'desarrollo': 'bg-primary text-primary',
    'produccion': 'bg-success text-success',
    'finalizado': 'bg-secondary text-secondary'
  };

  projectForm = this.fb.group({
    name: ['', Validators.required],
    description: ['', Validators.required],
    technologies: ['', Validators.required],
    status: ['desarrollo', Validators.required],
    project_url: ['']
  });

  ngOnInit() {
    this.loadProjects();
  }

  async loadProjects() {
    this.isLoading.set(true);
    try {
      const { data, error } = await this.supabase.client
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      this.projects.set(data as Project[]);
    } catch (e) {
      console.error(e);
    } finally {
      this.isLoading.set(false);
    }
  }

  openCreate() {
    this.editingProject.set(null);
    this.projectForm.reset({ status: 'desarrollo' });
    this.showModal.set(true);
  }

  openEdit(project: Project) {
    this.editingProject.set(project);
    this.projectForm.patchValue({
      name: project.name,
      description: project.description,
      technologies: project.technologies.join(', '),
      status: project.status,
      project_url: project.project_url
    });
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
  }

  async onSubmit() {
    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      return;
    }
    
    this.isSaving.set(true);
    try {
      const formValue = this.projectForm.value;
      const technologies = (formValue.technologies || '').split(',').map((t: string) => t.trim()).filter(Boolean);
      
      const payload = {
        name: formValue.name,
        description: formValue.description,
        technologies,
        status: formValue.status,
        project_url: formValue.project_url
      };

      const currentEdit = this.editingProject();
      
      if (currentEdit) {
        const { error } = await this.supabase.client
          .from('projects')
          .update(payload)
          .eq('id', currentEdit.id);
        if (error) throw error;
      } else {
        const { error } = await this.supabase.client
          .from('projects')
          .insert(payload);
        if (error) throw error;
      }
      this.closeModal();
      this.loadProjects();
    } catch (e) {
      console.error(e);
      alert("Error al guardar proyecto.");
    } finally {
      this.isSaving.set(false);
    }
  }

  async deleteProject(project: Project) {
    if (!confirm(`¿Eliminar el proyecto "${project.name}"?`)) return;
    
    try {
      const { error } = await this.supabase.client.from('projects').delete().eq('id', project.id);
      if (error) throw error;
      this.loadProjects();
    } catch (e) {
      console.error(e);
      alert("Error al eliminar proyecto.");
    }
  }
}
