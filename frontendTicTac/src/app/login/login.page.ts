import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { addIcons } from 'ionicons'; 
import { eyeOutline, eyeOffOutline } from 'ionicons/icons'; 
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton, 
  IonGrid, IonRow, IonCol, IonCard, IonCardHeader, IonCardTitle, IonCardContent, 
  IonItem, IonInput, IonButton, IonText, IonIcon 
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [ 
    FormsModule, RouterLink, IonContent, IonHeader, IonTitle, IonToolbar, 
    IonButtons, IonMenuButton, IonGrid, IonRow, IonCol, IonCard, IonCardHeader, 
    IonCardTitle, IonCardContent, IonItem, IonInput, IonButton, IonText, IonIcon 
  ]
})
export class LoginPage {
  email: string = '';
  password: string = '';
  errorMessage: string = '';
  showPassword = false; 

  constructor(private auth: AuthService, private router: Router) {
    addIcons({ eyeOutline, eyeOffOutline }); 
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  login(): void {
    if (!this.email || !this.password) {
      this.errorMessage = 'Inserisci email e password';
      return;
    }
    this.auth.login(this.email, this.password).subscribe({
      next: () => {
        if (this.auth.isAdmin()) {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/products']);
        }
      },
      error: () => {
        this.errorMessage = 'Credenziali non valide';
      }
    });
  }

}