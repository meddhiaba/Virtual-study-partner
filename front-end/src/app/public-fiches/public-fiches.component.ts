import { Component, OnInit } from '@angular/core';
import { FicheService } from '../espace-compte/create-fiche/create-fiche.service';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule, DatePipe, NgClass } from '@angular/common';
import { environment} from "../environments/environment";
@Component({
  selector: 'app-public-fiches',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe, NgClass, CommonModule],
  templateUrl: './public-fiches.component.html',
  styleUrl: './public-fiches.component.css'
})
export class PublicFichesComponent implements OnInit {
  baseUrl = environment.apiUrl;
  fiches: any[] = [];
  filteredFiches: any[] = [];
  isLoading: boolean = true;
  errorMessage: string = '';
  searchTerm: string = '';
  selectedType: string = 'all';
  selectedFiche: any = null;
  showModal: boolean = false;

  constructor(private ficheService: FicheService) {}

  ngOnInit(): void {
    this.loadPublicFiches();
  }

  loadPublicFiches(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.ficheService.getAllFiches().subscribe({
      next: (data) => {
        this.fiches = data;
        this.filteredFiches = [...this.fiches];
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Erreur lors du chargement des fiches publiques';
        console.error(err);
        this.isLoading = false;
      }
    });
  }

  filterFiches(): void {
    this.filteredFiches = this.fiches.filter(fiche => {
      const matchesSearch = fiche.titre.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesType = this.selectedType === 'all' || fiche.type.toLowerCase() === this.selectedType;
      return matchesSearch && matchesType;
    });
  }

  getTypeLabel(type: string): string {
    const types: { [key: string]: string } = {
      'document': 'Document',
      'image': 'Image',
      'video': 'Vidéo',
      'pdf': 'PDF',
      'link': 'Lien',
      'autre': 'Autre'
    };
    return types[type.toLowerCase()] || type;
  }

  getTypeClass(type: string): string {
    return `type-${type.toLowerCase()}`;
  }

  getPreviewContent(fiche: any): string {
    if (fiche.contenus && fiche.contenus.length > 0) {
      const firstContent = fiche.contenus[0];
      if (firstContent.text) {
        return firstContent.text.substring(0, 100) + (firstContent.text.length > 100 ? '...' : '');
      }
      return this.getTypeLabel(firstContent.type);
    }
    return 'Aucun contenu';
  }

  openModal(fiche: any): void {
    this.selectedFiche = fiche;
    this.showModal = true;
    document.body.style.overflow = 'hidden';
  }

  closeModal(): void {
    this.selectedFiche = null;
    this.showModal = false;
    document.body.style.overflow = 'auto';
  }

  trackById(index: number, fiche: any): number {
  return fiche.id;
}
}