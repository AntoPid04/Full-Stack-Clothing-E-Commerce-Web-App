import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonMenuButton, IonButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logoInstagram, logoTiktok, logoFacebook } from 'ionicons/icons';

@Component({
  selector: 'app-social',
  templateUrl: './tiktok.page.html',
  styleUrls: ['./tiktok.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButtons, IonMenuButton, IonButton, IonIcon]
})
export class TiktokPage implements OnInit {

  constructor() {
    addIcons({ logoInstagram, logoTiktok, logoFacebook });
  }

  ngOnInit() {
  }

}