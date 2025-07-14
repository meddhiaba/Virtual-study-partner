import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from '@angular/router';
import { LoginService } from '../login/login.service';

@Component({
  selector: 'app-espace-compte',
  standalone: true,
  imports: [RouterOutlet,RouterLink],
  templateUrl: './espace-compte.component.html',
  styleUrl: './espace-compte.component.css'
})
export class EspaceCompteComponent implements OnInit {

  userId: string | null = '';
  private loginService = inject(LoginService);

  constructor(private route: ActivatedRoute, private router:Router) { }

  ngOnInit(): void {
    // Récupérer l'ID de l'utilisateur depuis l'URL
    this.userId = this.route.snapshot.paramMap.get('id');
  }

  logout(): void {
  this.loginService.logout();
  this.router.navigate(['/']);
}
}