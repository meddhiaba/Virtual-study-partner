import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FlashcardService, FlashcardSet } from "../flashcard.service"

@Component({
  selector: 'app-homeuser',
  templateUrl: './homeuser.component.html',
  imports: [RouterLink],
  standalone: true,
  styleUrls: ['./homeuser.component.css']
})
export class HomeuserComponent implements OnInit {
  averageAccuracy: number = 0;
  totalAttempts: number = 0;

  constructor(private flashcardService: FlashcardService) {}

  ngOnInit(): void {
    this.loadTauxReussite();
  }

  loadTauxReussite(): void {
    this.flashcardService.getUserSets().subscribe({
      next: (sets) => {
        if (sets.length === 0) {
          this.averageAccuracy = 0;
          this.totalAttempts = 0;
          return;
        }

        const statsRequests = sets.map(set => 
          this.flashcardService.getSetStatistics(set.id)
        );

        Promise.all(statsRequests.map(req => req.toPromise()))
          .then(stats => {
            const totalAccuracy = stats.reduce((sum, s: any) => sum + s.accuracy, 0);
            const totalAttempts = stats.reduce((sum, s: any) => sum + s.totalAttempts, 0);

            this.averageAccuracy = Math.round(totalAccuracy / stats.length);
            this.totalAttempts = totalAttempts;
          })
          .catch(error => {
            console.error('Error loading statistics', error);
            this.averageAccuracy = 0;
            this.totalAttempts = 0;
          });
      },
      error: (err) => {
        console.error('Error loading user sets:', err);
        this.averageAccuracy = 0;
        this.totalAttempts = 0;
      }
    });
  }
}