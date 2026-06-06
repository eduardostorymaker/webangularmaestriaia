import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ResearchLinesService } from '../../../core/services/research-lines.service';
import { ResearchLine } from '../../../core/models';

@Component({
  selector: 'app-lineas-investigacion',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lineas-investigacion.component.html'
})
export class LineasInvestigacionComponent implements OnInit {
  private researchLinesService = inject(ResearchLinesService);
  
  lines = signal<ResearchLine[]>([]);
  isLoading = signal(true);

  ngOnInit() {
    this.loadData();
  }

  async loadData() {
    try {
      const rl = await this.researchLinesService.getResearchLines();
      this.lines.set(rl);
    } catch (e) {
      console.error(e);
      // Fallback a mock data
      this.lines.set([
        { id: '1', name: 'Machine Learning', description: 'Investigación en algoritmos de aprendizaje automático avanzado.', technologies: ['Python', 'TensorFlow', 'PyTorch'], icon: 'Brain', active: true, created_at: '', updated_at: '', objectives: 'Mejorar la precisión y eficiencia computacional.' },
        { id: '2', name: 'Visión Computacional', description: 'Procesamiento de imágenes y reconocimiento de patrones.', technologies: ['OpenCV', 'YOLO', 'C++'], icon: 'Cloud', active: true, created_at: '', updated_at: '', objectives: null }
      ]);
    } finally {
      this.isLoading.set(false);
    }
  }
}
