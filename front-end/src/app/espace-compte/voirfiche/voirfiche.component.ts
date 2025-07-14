  import { Component, OnInit, Pipe } from '@angular/core';
  import { FicheService } from '../create-fiche/create-fiche.service';
  import { ActivatedRoute, RouterLink } from '@angular/router';
  import { FormsModule } from '@angular/forms';
  import { DatePipe, NgClass } from '@angular/common';
  import { DomSanitizer } from '@angular/platform-browser';
import { environment } from '../../environments/environment';



  @Component({
    selector: 'app-voirfiche',
    standalone: true,
    imports: [FormsModule,NgClass,RouterLink,DatePipe],
    templateUrl: './voirfiche.component.html',
    styleUrl: './voirfiche.component.css'
  })
  export class FicheListComponent implements OnInit {
    baseUrl = environment.apiUrl;
    fiches: any[] = [];
    isLoading: boolean = true;
    errorMessage: string = '';
    currentUserId: string = '';
    selectedFiche: any = null;
    showModal: boolean = false;

    constructor(
      private ficheService: FicheService,
      private route: ActivatedRoute
    ) {}

    ngOnInit(): void {
      this.currentUserId = this.route.parent?.snapshot.paramMap.get('idu') || '';
      console.log(this.currentUserId);
      this.loadFiches();
    }

    loadFiches(): void {
      this.isLoading = true;
      this.errorMessage = '';
      
      this.ficheService.getFichesByUser(this.currentUserId).subscribe({
        next: (data) => {
          this.fiches = data;
          console.log(this.fiches);
          this.isLoading = false;
        },
        error: (err) => {
          this.errorMessage = 'Erreur lors du chargement des fiches';
          console.error(err);
          this.isLoading = false;
        }
      });
    }

    openModal(fiche: any): void {
      this.selectedFiche = fiche;
      this.showModal = true;
      document.body.style.overflow = 'hidden'; // Empêche le défilement de la page
      console.log("fiche: ", fiche)
    }

    closeModal(): void {
      this.showModal = false;
      document.body.style.overflow = 'auto'; // Rétablit le défilement
    }


    deleteFiche(ficheId: string): void {
      if (confirm('Êtes-vous sûr de vouloir supprimer cette fiche ?')) {
        this.ficheService.deleteFiche(ficheId).subscribe({
          next: () => {
            this.fiches = this.fiches.filter(f => f.id !== ficheId);
            if (this.selectedFiche?.id === ficheId) {
              this.closeModal();
            }
          },
          error: (err) => {
            this.errorMessage = 'Erreur lors de la suppression';
            console.error(err);
          }
        });
      }
    }

    getTypeLabel(type: string): string {
      const types: { [key: string]: string } = {
        'DOCUMENT': 'Document',
        'IMAGE': 'Image',
        'VIDEO': 'Vidéo',
        'PDF': 'PDF',
        'AUTRE': 'Autre'
      };
      return types[type] || type;
    }

    getTypeClass(type: string): string {
      return `type-${type.toLowerCase()}`;
    }

    // test(sf: any){
    //   console.log(sf)
    // }
    
  }
