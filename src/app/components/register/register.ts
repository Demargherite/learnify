import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  private auth = inject(AuthService);
  private router = inject(Router);
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  error = '';
  loading = false;

  submit(): void {
    this.error = '';
    if (!this.name.trim() || !this.email.trim() || !this.password) {
      this.error = 'Name, email and password are required.';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {
      this.error = 'Enter a valid email address.';
      return;
    }
    if (this.password.length < 8) {
      this.error = 'Password must contain at least 8 characters.';
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }

    this.loading = true;
    this.auth.register({ name: this.name.trim(), email: this.email.trim(), password: this.password }).subscribe({
      next: () => {
        this.loading = false;
        void this.router.navigate(['/login'], { queryParams: { registered: 'true' } });
      },
      error: err => {
        this.loading = false;
        this.error = err?.error?.message || 'Unable to create your account.';
      }
    });
  }
}
