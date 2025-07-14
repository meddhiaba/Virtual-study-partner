import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatbotService } from './chatbot.service';
import { DatePipe } from '@angular/common';
export interface Message {
  text: string;
  isUser: boolean;
  timestamp: Date;
}
@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [FormsModule,DatePipe],
  templateUrl: './chatbot.component.html',
  styleUrl: './chatbot.component.css'
})
export class ChatbotComponent implements OnInit {
  @ViewChild('messageContainer') private messageContainer!: ElementRef;

  userMessage: string = '';
  messages: Message[] = [];
  isLoading: boolean = false;

  constructor(private chatbotService: ChatbotService) {}

  ngOnInit(): void {
    // Message de bienvenue initial
    this.addBotMessage("Bonjour ! Je suis l'assistant StudyPartner. Comment puis-je vous aider dans vos révisions aujourd'hui ?");
  }

  sendMessage(): void {
    if (!this.userMessage.trim() || this.isLoading) return;

    const userMessage = this.userMessage;
    this.addUserMessage(userMessage);
    this.userMessage = '';
    this.isLoading = true;

    this.chatbotService.sendMessage(userMessage).subscribe({
      next: (response) => {
        this.addBotMessage(response.message);
        this.isLoading = false;
      },
      error: (error) => {
        this.addBotMessage("Désolé, je rencontre un problème technique. Veuillez réessayer plus tard.");
        console.error('Chatbot error:', error);
        this.isLoading = false;
      }
    });
  }

  private addUserMessage(text: string): void {
    this.messages.push({
      text,
      isUser: true,
      timestamp: new Date()
    });
    this.scrollToBottom();
  }

  private addBotMessage(text: string): void {
    this.messages.push({
      text,
      isUser: false,
      timestamp: new Date()
    });
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      try {
        this.messageContainer.nativeElement.scrollTop = this.messageContainer.nativeElement.scrollHeight;
      } catch(err) {
        console.error('Scroll error:', err);
      }
    }, 100);
  }
}
