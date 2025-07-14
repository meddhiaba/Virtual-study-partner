import { Component, OnInit } from '@angular/core';
import { FlashcardService, FlashcardSet } from '../flashcard.service';
import { ActivatedRoute, Router } from '@angular/router';
import { SlicePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-flashcard-list',
  standalone: true,
  imports: [SlicePipe,FormsModule],
  templateUrl: './flashcard-list.component.html',
  styleUrl: './flashcard-list.component.css'
})
export class FlashcardListComponent implements OnInit {
  sets: FlashcardSet[] = [];
  isLoading: boolean = true;
  errorMessage: string = '';
  showCreateSetModal: boolean = false;
  showCreateCardModal: boolean = false;
  newSetTitle: string = '';
  newCard = { question: '', answer: '' };
  currentSetId: string = '';
  userId: string = '';

  constructor(
    private flashcardService: FlashcardService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.userId = this.route.parent?.snapshot.paramMap.get('idu') || '';
    this.loadSets();
  }

  loadSets(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.flashcardService.getUserSets().subscribe({
      next: (data) => {
        this.sets = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Erreur lors du chargement des sets';
        console.error(err);
        this.isLoading = false;
      }
    });
  }

  openCreateSetModal(): void {
    this.showCreateSetModal = true;
  }

  openCreateCardModal(setId: string): void {
    this.currentSetId = setId;
    this.showCreateCardModal = true;
  }

  closeModal(): void {
    this.showCreateSetModal = false;
    this.showCreateCardModal = false;
    this.newSetTitle = '';
    this.newCard = { question: '', answer: '' };
  }

  createSet(): void {
    if (!this.newSetTitle.trim()) return;

    this.flashcardService.createSet(this.newSetTitle).subscribe({
      next: (newSet) => {
        this.sets.push(newSet);
        this.closeModal();
      },
      error: (err) => {
        this.errorMessage = 'Erreur lors de la création du set';
        console.error(err);
      }
    });
  }

  createCard(): void {
    if (!this.newCard.question.trim() || !this.newCard.answer.trim()) return;

    this.flashcardService.addCardToSet(this.currentSetId, this.newCard.question, this.newCard.answer)
      .subscribe({
        next: () => {
          this.loadSets(); // Recharger les sets pour afficher la nouvelle carte
          this.closeModal();
        },
        error: (err) => {
          this.errorMessage = 'Erreur lors de la création de la carte';
          console.error(err);
        }
      });
  }

  deleteSet(setId: string, event: Event): void {
    event.stopPropagation();

    if (confirm('Êtes-vous sûr de vouloir supprimer ce set et toutes ses cartes ?')) {
      this.flashcardService.deleteSet(setId).subscribe({
        next: () => {
          this.sets = this.sets.filter(s => s.id !== setId);
        },
        error: (err) => {
          this.errorMessage = 'Erreur lors de la suppression';
          console.error(err);
        }
      });
    }
  }

startReview(setId: string): void {
  this.router.navigate(['../flashcardreview', setId, 'review'], { relativeTo: this.route });
}

  viewSet(setId: string): void {
    this.router.navigate(['/flashcards', setId]);
  }
}
