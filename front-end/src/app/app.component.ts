import { Component, inject } from '@angular/core';
import {Router, RouterLink, RouterOutlet } from '@angular/router';
import { LoginService } from './login/login.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,RouterLink],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'vsp';

  private router = inject(Router);
  private loginService = inject(LoginService);

  get token(): string | null {
    return this.loginService.getToken();
  }

  get userId(): string | null {
    return localStorage.getItem('idu');
  }

  ngOnInit(): void {
    if (this.token) {
      const idu = this.userId;
      if (idu) {
        this.router.navigate([`/espace_compte/${idu}`]);
      }
    } else {
      this.router.navigate(['/login']);
    }
  }

  logout(): void {
    this.loginService.logout();
    this.router.navigate(['/']);
  }
}