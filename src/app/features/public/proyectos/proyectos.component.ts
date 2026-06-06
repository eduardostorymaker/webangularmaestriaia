import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectsService } from '../../../core/services/projects.service';
import { Project, ProjectStatus, PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS } from '../../../core/models';

@Component({
  selector: 'app-proyectos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './proyectos.component.html'
})
export class ProyectosComponent implements OnInit {
  private projectsService = inject(ProjectsService);
  
  projects = signal<Project[]>([]);
  isLoading = signal(true);
  
  PROJECT_STATUS_LABELS = PROJECT_STATUS_LABELS;
  PROJECT_STATUS_COLORS = PROJECT_STATUS_COLORS;
  
  statusList: ProjectStatus[] = ["planificacion", "desarrollo", "produccion", "finalizado"];

  ngOnInit() {
    this.loadData();
  }

  async loadData() {
    try {
      const p = await this.projectsService.getProjects();
      this.projects.set(p);
    } catch (e) {
      console.error(e);
      // Fallback a mock data si falla
      this.projects.set([
        { id: '1', name: 'Sistema de Predicción Médica', description: 'Uso de IA para predecir enfermedades con base en historiales clínicos anonimizados.', image_url: null, technologies: ['Python', 'Scikit-Learn', 'Pandas'], status: 'desarrollo', project_url: null, created_at: '', updated_at: '' },
        { id: '2', name: 'Chatbot Educativo', description: 'Asistente virtual implementado con RAG para resolver dudas de estudiantes universitarios.', image_url: null, technologies: ['NLP', 'OpenAI API', 'LangChain'], status: 'produccion', project_url: null, created_at: '', updated_at: '' }
      ]);
    } finally {
      this.isLoading.set(false);
    }
  }

  getCount(status: ProjectStatus): number {
    return this.projects().filter(p => p.status === status).length;
  }

  truncate(text: string, length: number): string {
    if (!text) return '';
    return text.length > length ? text.substring(0, length) + '...' : text;
  }

  getExternalUrl(url: string | null | undefined): string | null {
    if (!url) return null;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return 'https://' + url;
    }
    return url;
  }
}
