import { Component } from '@angular/core';
import { FicheService } from './create-fiche.service';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-create-fiche',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './create-fiche.component.html',
  styleUrl: './create-fiche.component.css'
})
export class FicheCreateComponent {
  titre: string = '';
  type: string = 'DOCUMENT';
  selectedFile: File | null = null;
  message: string = '';
  userId: string = '';

  constructor(private ficheService: FicheService, private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    this.userId = this.route.parent?.snapshot.paramMap.get('idu') || '';
    console.log(this.userId);
  }

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];
  }

  onSubmit(): void {

    this.ficheService.createFiche(this.titre, this.type, this.userId, this.selectedFile)
      .subscribe({
        next: (res) => {
          this.message = 'Fiche créée avec succès !';
          this.router.navigate(['/espace_compte',this.userId,'voirfiche']);
        },
        error: (err) => {
          console.error(err);
          this.message = 'Erreur lors de la création de la fiche.';
        }
      });
  }
}
