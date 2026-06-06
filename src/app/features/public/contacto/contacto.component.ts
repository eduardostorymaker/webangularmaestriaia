import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SupabaseService } from '../../../core/services/supabase.service';

@Component({
  selector: 'app-contacto',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contacto.component.html'
})
export class ContactoComponent {
  private fb = inject(FormBuilder);
  private supabase = inject(SupabaseService);

  contactForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    message: ['', Validators.required]
  });

  isLoading = false;
  isSent = false;
  errorMessage = '';

  async onSubmit() {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      const { error } = await this.supabase.client
        .from('contact_messages')
        .insert(this.contactForm.value);

      if (error) throw error;
      
      this.isSent = true;
      this.contactForm.reset();
    } catch (e: any) {
      console.error(e);
      this.errorMessage = 'Error al enviar el mensaje. Intenta de nuevo.';
    } finally {
      this.isLoading = false;
    }
  }

  resetForm() {
    this.isSent = false;
  }
}
