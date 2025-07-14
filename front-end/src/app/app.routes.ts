import { Routes } from '@angular/router';
import { AppComponent } from './app.component';
import { HomeComponent } from './home/home.component';
import { LoginComponent } from './login/login.component';
import { EspaceCompteComponent } from './espace-compte/espace-compte.component';
import { SignInComponent } from './sign-in/sign-in.component';
import { AproposComponent } from './apropos/apropos.component';
import { HomeuserComponent } from './espace-compte/homeuser/homeuser.component';
import { ChatbotComponent } from './espace-compte/chatbot/chatbot.component';
import { FicheCreateComponent } from './espace-compte/create-fiche/create-fiche.component';
import { FicheListComponent } from './espace-compte/voirfiche/voirfiche.component';
import { FlashcardListComponent } from './espace-compte/flashcard-list/flashcard-list.component';
import { FlashcardDetailComponent } from './espace-compte/flashcard-detail/flashcard-detail.component';
import { FlashcardReviewComponent } from './espace-compte/flashcard-review/flashcard-review.component';
import { PublicFichesComponent } from './public-fiches/public-fiches.component';

export const routes: Routes = [
    { path: '', redirectTo: 'home', pathMatch: 'full' },
    { path: 'home', title: 'Accueil', component: HomeComponent },
    { path: 'login', title: 'Se connecter', component: LoginComponent },
    {
        path: 'espace_compte/:idu', title: 'Espace compte', component: EspaceCompteComponent,
        children: [
            { path: 'homeuser', title: 'Accueil utilisateur', component: HomeuserComponent },
            { path: 'chatbot', title: 'Chat Bot', component: ChatbotComponent },
            {path: 'createfiche', title: 'Créer une fiche',component:FicheCreateComponent},
            {path: 'voirfiche', title: 'Voir les fiches',component:FicheListComponent},
            {path: 'flashcard-list', title: 'Flashcard', component: FlashcardListComponent},
            {path: 'flashcard-detail/:setId', title: 'Détails de la flashcard', component: FlashcardDetailComponent},
            { path: 'flashcardreview/:setId/review',title:'aaaa', component: FlashcardReviewComponent },
            { path: '', redirectTo: 'homeuser', pathMatch: 'full' }
        ]
    },
    { path: 'sign-in', title: 'S\'inscrire', component: SignInComponent },
    { path: 'apropos', title: 'À propos', component: AproposComponent },
    {path:'public-fiches', title: 'Fiches publiques', component:PublicFichesComponent},
    { path: '**', redirectTo: 'home' }
];
