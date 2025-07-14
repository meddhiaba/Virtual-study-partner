import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FicheService {
  private apiUrl = 'http://localhost:3000/api/fiches';

  constructor(private http: HttpClient) { }

  createFiche(titre: string, type: string, userId: string, file: File | null): Observable<any> {
    const formData = new FormData();
    formData.append('titre', titre);
    formData.append('type', type);
    formData.append('userId', userId);
    if (file) {
      formData.append('file', file);
    }

    return this.http.post(this.apiUrl, formData);
  }

  getFichesByUser(userId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/${userId}`);
  }

  getFicheById(ficheId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${ficheId}`);
  }

  deleteFiche(ficheId: any): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${ficheId}`);
  }

  updateFiche(ficheId: string, titre: string, type: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${ficheId}`, { titre, type });
  }

  getAllFiches(): Observable<any> {
    return this.http.get(`${this.apiUrl}/userFiches`); // /api/fiches/user
  }

}
