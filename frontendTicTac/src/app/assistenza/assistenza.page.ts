import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton, 
  IonCard, IonCardContent, IonList, IonItem, IonIcon, IonLabel, IonButton 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { mailOutline, callOutline, locationOutline } from 'ionicons/icons';

@Component({
  selector: 'app-assistenza',
  templateUrl: './assistenza.page.html',
  styleUrls: ['./assistenza.page.scss'],
  standalone: true,
  imports: [CommonModule, IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, 
    IonMenuButton, IonCard, IonCardContent, IonList, IonItem, IonIcon, IonLabel, IonButton]
})
export class AssistenzaPage {

  constructor() {
    addIcons({ mailOutline, callOutline, locationOutline });
  }

 
  apriEmail() {
    const emailDestinatario = 'tic-tacloradellamoda@libero.it';
    const oggetto = encodeURIComponent('Richiesta Assistenza Tic Tac');
    const urlGmailWeb = `https://mail.google.com/mail/?view=cm&fs=1&to=${emailDestinatario}&su=${oggetto}`;
    window.open(urlGmailWeb, '_blank');
  }

  apriWhatsApp() {
    const numeroTelefono = '393711648053';
    const testoPredefinito = encodeURIComponent('Ciao Tic Tac, avrei bisogno di assistenza.');
    const urlWhatsApp = `https://wa.me/${numeroTelefono}?text=${testoPredefinito}`;
    window.open(urlWhatsApp, '_blank');
  }
}