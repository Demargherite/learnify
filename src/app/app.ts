import { Component, inject } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './services/auth';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private router = inject(Router);
  auth = inject(AuthService);

  get isAuthRoute(): boolean {
    return ['/login', '/register'].includes(this.router.url);
  }

  get currentUser() {
    return this.auth.getCurrentUser();
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
