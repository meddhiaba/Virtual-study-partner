import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface FlashcardSet {
  id: string;
  title: string;
  createdById: string;
  flashcards: Flashcard[];
  _count?: { flashcards: number };
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  setId: string;
}

interface AttemptResult {
  accuracy: number;
}

interface SetStatistics {
  totalAttempts: number;
  accuracy: number;
}

@Injectable({
  providedIn: 'root'
})
export class FlashcardService {
  private apiUrl = 'http://localhost:3000/api/flashcards';
  token = localStorage.getItem('token');
constructor(private http: HttpClient) {}

  createSet(title: string): Observable<FlashcardSet> {
    return this.http.post<FlashcardSet>(`${this.apiUrl}/sets`, { title }, { headers: { Authorization: `Bearer ${this.token}`} });
  }

  getUserSets(): Observable<FlashcardSet[]> {
    return this.http.get<FlashcardSet[]>(`${this.apiUrl}/sets`, { headers: { Authorization: `Bearer ${this.token}`} });
  }

  deleteSet(setId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/sets/${setId}`, { headers: { Authorization: `Bearer ${this.token}`} });
  }

  addCardToSet(setId: string, question: string, answer: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/sets/${setId}/cards`, 
      { question, answer }, { headers: { Authorization: `Bearer ${this.token}`} }
    );
  }

  updateCard(cardId: string, question: string, answer: string): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(
      `${this.apiUrl}/cards/${cardId}`, 
      { question, answer }, { headers: { Authorization: `Bearer ${this.token}`} }
    );
  }

  recordAttempt(cardId: string, correct: boolean): Observable<AttemptResult> {
    return this.http.post<AttemptResult>(
      `${this.apiUrl}/cards/${cardId}/attempt`, 
      { correct }, { headers: { Authorization: `Bearer ${this.token}`} }
    );
  }

  getSetStatistics(setId: string): Observable<SetStatistics> {
    return this.http.get<SetStatistics>(`${this.apiUrl}/sets/${setId}/stats`, { headers: { Authorization: `Bearer ${this.token}`} });
  }

    getFlashcards(setId: string): Observable<Flashcard[]> {
    return this.http.get<Flashcard[]>(`${this.apiUrl}/sets/${setId}`, { headers: { Authorization: `Bearer ${this.token}`} });
  }
  getSetById(setId: string): Observable<FlashcardSet> {
  return this.http.get<FlashcardSet>(
    `${this.apiUrl}/sets/${setId}`,
    { headers: { Authorization: `Bearer ${this.token}` } }
  );
}
}
