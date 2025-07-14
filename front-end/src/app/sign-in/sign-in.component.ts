import { Component } from '@angular/core';
import { SigninService } from './signin.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.css'
})
export class SignInComponent {
  nom: string = '';
  email: string = '';
  motDePasse: string = '';
  errorMessage: string = '';

  constructor(private authService: SigninService, private router: Router) { }

  onSubmit(): void {
    this.authService.register(this.nom, this.email, this.motDePasse).subscribe({
      next: (response) => {
        console.log('Utilisateur créé avec succès:', response.message);
        // Rediriger l'utilisateur vers la page de connexion
        this.router.navigate(['/login']);
      },
      error: (error) => {
        this.errorMessage = 'Erreur lors de la création du compte. Veuillez réessayer.';
        console.error('Erreur:', error);
      }
    });
  }
}
