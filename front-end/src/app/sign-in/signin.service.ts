import { Injectable } from '@angular/core';
import { signin } from './signin';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
const API_URL = 'http://localhost:3000/api/auth';

interface AuthResponse {
  message: string;
  user:signin
}
@Injectable({
  providedIn: 'root'
})
export class SigninService {

  constructor(private http: HttpClient) { }

  register(nom: string, email: string, motDePasse: string): Observable<AuthResponse> {
    const body = { nom, email, motDePasse };
    return this.http.post<AuthResponse>(`${API_URL}/register`, body).pipe(
      catchError(this.handleError)
    );
  }

  // Fonction pour gérer les erreurs
  private handleError(error: any): Observable<never> {
    console.error('Une erreur est survenue:', error);
    return throwError(() => error);
  }
}
