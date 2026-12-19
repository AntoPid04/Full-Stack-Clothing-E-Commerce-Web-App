import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import {
  IonApp, IonSplitPane, IonMenu, IonContent, IonList, IonListHeader,
  IonMenuToggle, IonItem, IonIcon, IonLabel, IonRouterOutlet, IonRouterLink, 
  IonBadge, AlertController} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';
import { CartService } from './services/cart.service';
import {
  mailOutline, mailSharp, paperPlaneOutline, paperPlaneSharp,
  heartOutline, heartSharp, archiveOutline, archiveSharp, trashOutline,
  trashSharp, warningOutline, warningSharp, bookmarkOutline, bookmarkSharp,
  bag, bagOutline, bagSharp, location, locationOutline, locationSharp, logIn,
  helpCircle, logoInstagram, logoWhatsapp, logOutOutline, personCircleOutline,
  cartOutline, cartSharp, shieldCheckmarkOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  imports: [
    RouterLink, RouterLinkActive, AsyncPipe,
    IonApp, IonSplitPane, IonMenu, IonContent, IonList, IonListHeader,
    IonMenuToggle, IonItem, IonIcon, IonLabel, IonRouterLink, IonRouterOutlet, IonBadge
  ],
})
export class AppComponent implements OnInit {
  public appPages = [
    { title: 'Prodotti',      url: '/products',  icon: 'bag' },
    { title: 'Sede fisica',   url: '/negozio',   icon: 'location' },
    { title: 'Assistenza',    url: '/assistenza', icon: 'help-circle' },
    { title: 'Social',        url: '/tiktok',    icon: 'logo-instagram' },
  ];

  constructor(
    public auth: AuthService,
    public cart: CartService,
    private router: Router,
    private alertCtrl: AlertController
  ) {
    addIcons({
      mailOutline, mailSharp, paperPlaneOutline, paperPlaneSharp,
      heartOutline, heartSharp, archiveOutline, archiveSharp,
      trashOutline, trashSharp, warningOutline, warningSharp,
      bookmarkOutline, bookmarkSharp,
      bag, 'bag-outline': bagOutline, 'bag-sharp': bagSharp,
      location, 'location-outline': locationOutline, 'location-sharp': locationSharp,
      'logo-instagram': logoInstagram, 'logo-instagram-outline': logoInstagram, 'logo-instagram-sharp': logoInstagram,
      'log-in': logIn, 'log-in-outline': logIn, 'log-in-sharp': logIn,
      'help-circle': helpCircle, 'help-circle-outline': helpCircle, 'help-circle-sharp': helpCircle,
      'logo-whatsapp': logoWhatsapp,
      'log-out-outline': logOutOutline,
      'person-circle-outline': personCircleOutline,
      'cart-outline': cartOutline, 'cart-sharp': cartSharp,
      'shield-checkmark-outline': shieldCheckmarkOutline,
    });
  }

  ngOnInit(): void {
    this.cart.refreshCount();
  }

  async logout(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Conferma Logout',
      message: 'Sei sicuro di voler effettuare il logout?',
      buttons: [
        {
          text: 'Annulla',
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: 'Sì, esci',
          handler: () => {
            this.auth.logout();
            this.router.navigate(['/login']);
          }
        }
      ]
    });

    await alert.present();
  }
}