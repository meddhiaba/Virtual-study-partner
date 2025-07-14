import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FlashcardService } from '../flashcard.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-flashcard-detail',
  standalone: true,
  imports: [FormsModule,RouterLink],
  templateUrl: './flashcard-detail.component.html',
  styleUrl: './flashcard-detail.component.css'
})
export class FlashcardDetailComponent implements OnInit {
  currentSet: any = null;
  flashcards: any[] = [];
  isLoading: boolean = true;
  statistics: any = null;
  
  showCardModal: boolean = false;
  isEditing: boolean = false;
  currentCard: any = {
    question: '',
    answer: ''
  };

  constructor(
    private flashcardService: FlashcardService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const setId = this.route.snapshot.paramMap.get('setId');
    if (setId) {
      this.loadSetDetails(setId);
      this.loadStatistics(setId);
    }
  }

  loadSetDetails(setId: string): void {
    this.isLoading = true;
    
    this.flashcardService.getUserSets().subscribe({
      next: (sets) => {
        this.currentSet = sets.find((s: any) => s.id === setId);
        if (this.currentSet) {
          this.flashcards = this.currentSet.flashcards || [];
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      }
    });
  }

  loadStatistics(setId: string): void {
    this.flashcardService.getSetStatistics(setId).subscribe({
      next: (stats) => {
        this.statistics = stats;
      },
      error: (err) => {
        console.error('Failed to load statistics:', err);
      }
    });
  }

  openAddCardModal(): void {
    this.currentCard = { question: '', answer: '' };
    this.isEditing = false;
    this.showCardModal = true;
  }

  openEditModal(card: any): void {
    this.currentCard = { ...card };
    this.isEditing = true;
    this.showCardModal = true;
  }

  closeCardModal(): void {
    this.showCardModal = false;
  }

  handleCardSubmit(): void {
    if (!this.currentSet?.id) return;

    if (this.isEditing) {
      this.flashcardService.updateCard(
        this.currentCard.id,
        this.currentCard.question,
        this.currentCard.answer
      ).subscribe({
        next: () => {
          const index = this.flashcards.findIndex(c => c.id === this.currentCard.id);
          if (index !== -1) {
            this.flashcards[index] = { ...this.currentCard };
          }
          this.closeCardModal();
        },
        error: (err) => {
          console.error('Failed to update card:', err);
        }
      });
    } else {
      this.flashcardService.addCardToSet(
        this.currentSet.id,
        this.currentCard.question,
        this.currentCard.answer
      ).subscribe({
        next: () => {
          this.loadSetDetails(this.currentSet.id);
          this.closeCardModal();
        },
        error: (err) => {
          console.error('Failed to add card:', err);
        }
      });
    }
  }

  deleteCard(cardId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette carte ?')) {
      // Implémentez la suppression de carte si disponible dans votre service
      // this.flashcardService.deleteCard(cardId).subscribe(...)
    }
  }
}
