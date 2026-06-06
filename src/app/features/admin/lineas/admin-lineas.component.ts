import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SupabaseService } from '../../../core/services/supabase.service';
import { ResearchLine } from '../../../core/models';

@Component({
  selector: 'app-admin-lineas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-lineas.component.html'
})
export class AdminLineasComponent implements OnInit {
  private fb = inject(FormBuilder);
  private supabase = inject(SupabaseService);

  lines = signal<ResearchLine[]>([]);
  isLoading = signal(true);
  
  showModal = signal(false);
  editingLine = signal<ResearchLine | null>(null);
  isSaving = signal(false);

  lineForm = this.fb.group({
    name: ['', Validators.required],
    description: ['', Validators.required],
    objectives: [''],
    technologies: ['', Validators.required],
    icon: [''],
    active: [true]
  });

  ngOnInit() {
    this.loadLines();
  }

  async loadLines() {
    this.isLoading.set(true);
    try {
      const { data, error } = await this.supabase.client
        .from('research_lines')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      this.lines.set(data as ResearchLine[]);
    } catch (e) {
      console.error(e);
    } finally {
      this.isLoading.set(false);
    }
  }

  openCreate() {
    this.editingLine.set(null);
    this.lineForm.reset({ active: true });
    this.showModal.set(true);
  }

  openEdit(line: ResearchLine) {
    this.editingLine.set(line);
    this.lineForm.patchValue({
      name: line.name,
      description: line.description,
      objectives: line.objectives,
      technologies: line.technologies.join(', '),
      icon: line.icon,
      active: line.active
    });
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
  }

  async toggleActive(line: ResearchLine, event: any) {
    const newActive = event.target.checked;
    try {
      const { error } = await this.supabase.client
        .from('research_lines')
        .update({ active: newActive })
        .eq('id', line.id);
      if (error) throw error;
      this.loadLines();
    } catch (e) {
      console.error(e);
      event.target.checked = !newActive;
    }
  }

  async onSubmit() {
    if (this.lineForm.invalid) {
      this.lineForm.markAllAsTouched();
      return;
    }
    
    this.isSaving.set(true);
    try {
      const formValue = this.lineForm.value;
      const technologies = (formValue.technologies || '').split(',').map((t: string) => t.trim()).filter(Boolean);
      
      const payload = {
        name: formValue.name,
        description: formValue.description,
        objectives: formValue.objectives,
        technologies,
        icon: formValue.icon,
        active: formValue.active
      };

      const currentEdit = this.editingLine();
      
      if (currentEdit) {
        const { error } = await this.supabase.client
          .from('research_lines')
          .update(payload)
          .eq('id', currentEdit.id);
        if (error) throw error;
      } else {
        const { error } = await this.supabase.client
          .from('research_lines')
          .insert(payload);
        if (error) throw error;
      }
      this.closeModal();
      this.loadLines();
    } catch (e) {
      console.error(e);
      alert("Error al guardar línea.");
    } finally {
      this.isSaving.set(false);
    }
  }

  async deleteLine(line: ResearchLine) {
    if (!confirm(`¿Eliminar la línea "${line.name}"?`)) return;
    
    try {
      const { error } = await this.supabase.client.from('research_lines').delete().eq('id', line.id);
      if (error) throw error;
      this.loadLines();
    } catch (e) {
      console.error(e);
      alert("Error al eliminar línea.");
    }
  }
}
