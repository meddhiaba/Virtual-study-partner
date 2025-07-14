import { inject, Injectable } from '@angular/core';
import { Login } from './login';
import { catchError, Observable } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';

const LOGIN_URL = 'http://localhost:3000/api/auth/login';  // L'URL de l'API de connexion

interface AuthResponse {
  token: string;
  user: Login;  // Ici, tu peux définir un modèle pour l'utilisateur si tu veux
  idu: number;  // ID de l'utilisateur
}

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  constructor(private http: HttpClient) {}

  // Fonction de login
  login(email: string, motDePasse: string): Observable<AuthResponse> {
    const body = { email, motDePasse };

    return this.http.post<AuthResponse>(LOGIN_URL, body).pipe(
      catchError(this.handleError)
    );
  }

  // Gérer les erreurs
  private handleError(error: any): Observable<never> {
    console.error('Une erreur est survenue:', error);
    throw error;  // Tu peux aussi afficher des notifications ici
  }

  // Sauvegarder le token dans le localStorage
  saveToken(token: string): void {
    localStorage.setItem('token', token);
  }

  // Récupérer le token
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // Déconnexion
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('idu');
  }

  // Vérifier si l'utilisateur est connecté
  isLoggedIn(): boolean {
    return this.getToken() !== null;
  }

  // Ajouter le token au header pour les requêtes authentifiées
  getAuthHeaders() {
    const token = this.getToken();
    return { Authorization: token ? `Bearer ${token}` : '' };
  }
}