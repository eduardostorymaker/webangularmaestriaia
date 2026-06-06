import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { SupabaseService } from '../services/supabase.service';

export const publicGuard: CanActivateFn = async () => {
  const router = inject(Router);
  const supabase = inject(SupabaseService);

  const { data: { session } } = await supabase.client.auth.getSession();

  if (!session) {
    return true;
  }

  // Already logged in, redirect to admin
  router.navigate(['/admin']);
  return false;
};
