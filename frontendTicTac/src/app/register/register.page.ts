import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { addIcons } from 'ionicons';
import { eyeOutline, eyeOffOutline, checkmarkCircleOutline, closeCircleOutline } from 'ionicons/icons';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton, 
  IonGrid, IonRow, IonCol, IonCard, IonCardHeader, IonCardTitle, IonCardContent, 
  IonItem, IonInput, IonButton, IonText, IonIcon
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [ 
    FormsModule, RouterLink, IonContent, IonHeader, IonTitle, IonToolbar, 
    IonButtons, IonMenuButton, IonGrid, IonRow, IonCol, IonCard, IonCardHeader, 
    IonCardTitle, IonCardContent, IonItem, IonInput, IonButton, IonText, IonIcon
  ]
})
export class RegisterPage {
  nome: string = '';
  cognome: string = '';
  email: string = '';
  password: string = '';
  confermaPassword: string = '';
  errorMessage: string = '';

  showPassword = false; 
  showConfirmPassword = false; 

  constructor(private auth: AuthService, private router: Router) {
    addIcons({ eyeOutline, eyeOffOutline, checkmarkCircleOutline, closeCircleOutline });
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  get hasMinLength(): boolean {
    return this.password.length >= 6;
  }

  get hasMaxLength(): boolean {
    return this.password.length > 0 && this.password.length <= 30;
  }

  get hasNumber(): boolean {
    return /\d/.test(this.password);
  }

  get hasUppercase(): boolean {
    return /[A-Z]/.test(this.password);
  }

  get hasLowercase(): boolean {
    return /[a-z]/.test(this.password);
  }

  get hasSymbol(): boolean {
    return /[^A-Za-z0-9]/.test(this.password);
  }

  get isPasswordValid(): boolean {
    const maxValido = this.password.length <= 30; 
    return this.hasMinLength && maxValido && this.hasNumber && 
           this.hasUppercase && this.hasLowercase && this.hasSymbol;
  }

  get isFormValid(): boolean {
    return !!this.nome.trim() && 
           !!this.cognome.trim() && 
           !!this.email.trim() && 
           this.isPasswordValid && 
           this.password === this.confermaPassword;
  }

  register(): void {
    if (!this.isFormValid) {
      if (this.password !== this.confermaPassword) {
        this.errorMessage = 'Le password non coincidono';
      } else {
        this.errorMessage = 'Compila tutti i campi correttamente.';
      }
      return;
    }

    this.errorMessage = ''; 

    this.auth.register({ 
      nome: this.nome.trim(), 
      cognome: this.cognome.trim(), 
      email: this.email.trim(), 
      password: this.password 
    }).subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Errore durante la registrazione. Riprova.';
      }
    });
  }
}