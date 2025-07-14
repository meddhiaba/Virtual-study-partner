import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

interface ChatbotResponse {
  message: string;
}
const chat_URL = 'http://localhost:3000/api/chatbot';
@Injectable({
  providedIn: 'root'
})
export class ChatbotService {
  private apiUrl = `${chat_URL}/message`;

  constructor(private http: HttpClient) {}

  sendMessage(message: string): Observable<ChatbotResponse> {
    return this.http.post<ChatbotResponse>(this.apiUrl, { message });
  }
}
