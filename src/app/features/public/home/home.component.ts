import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SettingsService, DEFAULT_SETTINGS } from '../../../core/services/settings.service';
import { ResearchLinesService } from '../../../core/services/research-lines.service';
import { ProfilesService } from '../../../core/services/profiles.service';
import { ProjectsService } from '../../../core/services/projects.service';
import { SiteSettings, ResearchLine, Profile, Project, PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS } from '../../../core/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  settingsService = inject(SettingsService);
  researchLinesService = inject(ResearchLinesService);
  profilesService = inject(ProfilesService);
  projectsService = inject(ProjectsService);

  settings = signal<SiteSettings>(DEFAULT_SETTINGS);
  researchLines = signal<ResearchLine[]>([]);
  profiles = signal<Partial<Profile>[]>([]);
  projects = signal<Project[]>([]);

  PROJECT_STATUS_LABELS = PROJECT_STATUS_LABELS;
  PROJECT_STATUS_COLORS = PROJECT_STATUS_COLORS;

  ngOnInit() {
    this.loadData();
  }

  async loadData() {
    try {
      const [s, rl, pr, pj] = await Promise.all([
        this.settingsService.getSiteSettings().catch(() => DEFAULT_SETTINGS),
        this.researchLinesService.getResearchLines().catch(() => this.getMockResearchLines()),
        this.profilesService.getFeaturedProfiles(6).catch(() => this.getMockProfiles()),
        this.projectsService.getFeaturedProjects(3).catch(() => this.getMockProjects())
      ]);
      
      this.settings.set(s);
      this.researchLines.set(rl);
      this.profiles.set(pr);
      this.projects.set(pj);
    } catch (e) {
      console.error(e);
      this.settings.set(DEFAULT_SETTINGS);
      this.researchLines.set(this.getMockResearchLines());
      this.profiles.set(this.getMockProfiles());
      this.projects.set(this.getMockProjects());
    }
  }

  getMockResearchLines(): ResearchLine[] {
    return [
      { id: '1', name: 'Machine Learning', description: 'Investigación en algoritmos de aprendizaje automático avanzado.', technologies: ['Python', 'TensorFlow', 'PyTorch'], icon: 'Brain', active: true, created_at: '', updated_at: '', objectives: null },
      { id: '2', name: 'Visión Computacional', description: 'Procesamiento de imágenes y reconocimiento de patrones.', technologies: ['OpenCV', 'YOLO', 'C++'], icon: 'Cloud', active: true, created_at: '', updated_at: '', objectives: null },
      { id: '3', name: 'Procesamiento de Lenguaje Natural', description: 'Análisis y generación de texto mediante IA.', technologies: ['Transformers', 'HuggingFace', 'NLP'], icon: 'Layers', active: true, created_at: '', updated_at: '', objectives: null }
    ];
  }

  getMockProfiles(): Partial<Profile>[] {
    return [
      { id: '1', slug: 'john-doe', first_name: 'John', last_name: 'Doe', specialty: 'AI Researcher', role: 'Director', photo_url: null },
      { id: '2', slug: 'jane-smith', first_name: 'Jane', last_name: 'Smith', specialty: 'Data Scientist', role: 'Investigadora', photo_url: null },
      { id: '3', slug: 'alan-turing', first_name: 'Alan', last_name: 'Turing', specialty: 'Machine Learning', role: 'Investigador', photo_url: null }
    ];
  }

  getMockProjects(): Project[] {
    return [
      { id: '1', name: 'Sistema de Predicción Médica', description: 'Uso de IA para predecir enfermedades con base en historiales.', image_url: null, technologies: ['Python', 'Scikit-Learn'], status: 'desarrollo', project_url: null, created_at: '', updated_at: '' },
      { id: '2', name: 'Chatbot Educativo', description: 'Asistente virtual para resolver dudas de estudiantes.', image_url: null, technologies: ['NLP', 'OpenAI API'], status: 'produccion', project_url: null, created_at: '', updated_at: '' }
    ];
  }

  getInitials(first: string, last: string): string {
    return `${first?.charAt(0) || ''}${last?.charAt(0) || ''}`.toUpperCase();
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
