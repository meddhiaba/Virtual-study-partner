import { Component, OnInit } from '@angular/core';
import { FlashcardService, FlashcardSet } from '../flashcard.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Location } from '@angular/common';

interface Flashcard {
  id: string;
  question: string;
  answer: string;
  showAnswer: boolean;
  userAnswer: string;
  isCorrect: boolean | null;
}

@Component({
  selector: 'app-flashcard-review',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './flashcard-review.component.html',
  styleUrl: './flashcard-review.component.css'
})
export class FlashcardReviewComponent implements OnInit {
  setId: string = '';
  setTitle: string = '';
  flashcards: Flashcard[] = [];
  currentIndex: number = 0;
  isLoading: boolean = true;
  showResults: boolean = false;
  errorMessage: string = '';
  reviewMode: 'question-first' | 'answer-first' = 'question-first';
  score = { correct: 0, total: 0 };

  constructor(
    private route: ActivatedRoute,
    private flashcardService: FlashcardService,
    private router: Router,
    private location: Location
  ) {}

  ngOnInit(): void {
    this.setId = this.route.snapshot.paramMap.get('setId') || '';
    this.loadSetInfo();
    this.loadFlashcards();
  }

  loadSetInfo(): void {
    this.flashcardService.getSetById(this.setId).subscribe({
      next: (set) => (this.setTitle = set.title),
      error: (err) => {
        this.errorMessage = 'Erreur lors du chargement du set';
        console.error(err);
      }
    });
  }

  loadFlashcards(): void {
    this.isLoading = true;
    this.flashcardService.getSetById(this.setId).subscribe({
      next: (data) => {
        this.flashcards = data.flashcards.map((f) => ({
          ...f,
          showAnswer: false,
          userAnswer: '',
          isCorrect: null
        }));
        this.score.total = this.flashcards.length;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Erreur lors du chargement des flashcards';
        this.isLoading = false;
        console.error(err);
      }
    });
  }

checkAnswer(): void {
  const card = this.flashcards[this.currentIndex];
  const user = card.userAnswer.trim().toLowerCase();
  const expected = (this.reviewMode === 'question-first'
    ? card.answer
    : card.question
  ).trim().toLowerCase();

  card.isCorrect = user === expected;
  card.showAnswer = true;

  if (card.isCorrect) {
    this.score.correct++;
  }

  this.flashcardService.recordAttempt(card.id, card.isCorrect).subscribe({
    next: () => {},
    error: (err) => {
      this.errorMessage = "Erreur lors de l'enregistrement de la tentative";
      console.error(err);
    }
  });
}

  nextCard(): void {
    if (this.currentIndex < this.flashcards.length - 1) {
      this.currentIndex++;
    } else {
      this.showResults = true;
    }
  }

  restart(): void {
    this.flashcards.forEach((card) => {
      card.showAnswer = false;
      card.userAnswer = '';
      card.isCorrect = null;
    });
    this.currentIndex = 0;
    this.score.correct = 0;
    this.showResults = false;
  }

  backToSet(): void {
    this.location.back();
  }

  toggleReviewMode(): void {
    this.reviewMode =
      this.reviewMode === 'question-first' ? 'answer-first' : 'question-first';
  }

  toggleAnswer(): void {
    this.flashcards[this.currentIndex].showAnswer = true;
  }
}