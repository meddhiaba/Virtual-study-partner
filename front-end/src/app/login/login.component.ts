import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from './login.service';
import { FormsModule } from '@angular/forms';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink,FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  email: string = '';
  motDePasse: string = '';
  errorMessage: string = '';

  constructor(private authService: LoginService, private router: Router) { }

   onSubmit(): void {
    this.authService.login(this.email, this.motDePasse).subscribe({
      next: (response) => {
        // Sauvegarder le token
        this.authService.saveToken(response.token);
        
        // Récupérer l'ID de l'utilisateur (response.idu) et rediriger vers la page de l'utilisateur
        const userId = response.idu;
        this.router.navigate(['/espace_compte', userId]);  // redirection vers la page utilisateur
      },
      error: (error) => {
        // Afficher un message d'erreur si la connexion échoue
        this.errorMessage = 'Identifiants incorrects ou erreur serveur.';
        console.error(error);
      }
    });
  }
}
