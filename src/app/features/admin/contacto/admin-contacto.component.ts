import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SupabaseService } from '../../../core/services/supabase.service';
import { ContactMessage } from '../../../core/models';

@Component({
  selector: 'app-admin-contacto',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-contacto.component.html'
})
export class AdminContactoComponent implements OnInit {
  private supabase = inject(SupabaseService);
  
  messages = signal<ContactMessage[]>([]);
  isLoading = signal(true);

  ngOnInit() {
    this.loadMessages();
  }

  async loadMessages() {
    try {
      const { data, error } = await this.supabase.client
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      this.messages.set(data as ContactMessage[]);
    } catch (e) {
      console.error(e);
    } finally {
      this.isLoading.set(false);
    }
  }
}
