import { Component, OnInit } from '@angular/core';
import { ViewWillEnter } from '@ionic/angular';

import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ToastController } from '@ionic/angular/standalone';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader,
  IonCardTitle, IonCardContent, IonButton, IonButtons, IonMenuButton,
  IonItem, IonInput, IonLabel, IonRadio, IonRadioGroup, IonBackButton, IonText
} from '@ionic/angular/standalone';
import { AddressService, Address } from '../services/address.service';
import { OrderService } from '../services/order.service';
import { CartService } from '../services/cart.service';

@Component({
  selector: 'app-checkout',
  templateUrl: 'checkout.page.html',
  styleUrls: ['checkout.page.scss'],
  standalone: true,
  imports: [
    FormsModule,IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader,
    IonCardTitle, IonCardContent, IonButton, IonButtons, IonMenuButton,
    IonItem, IonInput, IonLabel, IonRadio, IonRadioGroup, IonBackButton, IonText
  ]
})
export class CheckoutPage implements OnInit, ViewWillEnter  {
  addresses: Address[] = [];
  selectedAddressId: number | null = null;
  showNewAddressForm = false;
  newVia = '';
  newCitta = '';
  newCap = '';
  newProvincia = '';
  newPaese = 'Italia';
  editingAddressId: number | null = null;
  editVia = '';
  editCitta = '';
  editCap = '';
  editProvincia = '';
  editPaese = 'Italia';
  errorMessage = '';
  loading = false;

  constructor(
    private addressService: AddressService,
    private orderService: OrderService,
    private cartService: CartService,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadAddresses();
  }


  ionViewWillEnter(): void {
    this.loadAddresses();
  }


  loadAddresses(): void {
    this.addressService.getMyAddresses().subscribe(a => {
      this.addresses = a;

      const stillExists = a.some(addr => addr.id === this.selectedAddressId);
      if (!stillExists) {
        this.selectedAddressId = a.length > 0 ? a[0].id : null;
      }

      this.showNewAddressForm = a.length === 0;
    });
  }

  startEditAddress(a: Address): void {
    this.editingAddressId = a.id;
    this.editVia       = a.via;
    this.editCitta     = a.citta;
    this.editCap       = a.cap;
    this.editProvincia = a.provincia ?? '';
    this.editPaese     = a.paese;
    this.errorMessage  = '';
  }

  cancelEditAddress(): void {
    this.editingAddressId = null;
  }

  saveEditAddress(): void {
    if (!this.editVia || !this.editCitta || !this.editCap) {
      this.errorMessage = 'Via, città e CAP sono obbligatori';
      return;
    }
    this.addressService.update(this.editingAddressId!, {
      via: this.editVia,
      citta: this.editCitta,
      cap: this.editCap,
      provincia: this.editProvincia,
      paese: this.editPaese
    }).subscribe({
      next: () => {
        this.editingAddressId = null;
        this.loadAddresses();
        this.showToast('Indirizzo aggiornato');
      },
      error: () => { this.errorMessage = 'Errore nell\'aggiornamento dell\'indirizzo'; }
    });
  }
  
  saveNewAddress(): void {
    if (!this.newVia || !this.newCitta || !this.newCap) {
      this.errorMessage = 'Via, città e CAP sono obbligatori';
      return;
    }
    this.addressService.create({
      via: this.newVia, citta: this.newCitta, cap: this.newCap,
      provincia: this.newProvincia, paese: this.newPaese
    }).subscribe({
      next: (a) => {
        this.addresses.push(a);
        this.selectedAddressId = a.id;
        this.showNewAddressForm = false;
        this.clearNewAddressForm();
      },
      error: () => this.errorMessage = 'Errore nel salvataggio dell\'indirizzo'
    });
  }

  confirmOrder(): void {
    this.errorMessage = '';
    this.loading = true;
    this.orderService.createFromCart(this.selectedAddressId).subscribe({
      next: () => {
        this.cartService.refreshCount();
        this.showToast('Ordine confermato! Grazie per il tuo acquisto.');
        this.router.navigate(['/area-personale']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message ?? 'Errore nella creazione dell\'ordine';
      }
    });
  }

  private clearNewAddressForm(): void {
    this.newVia = ''; this.newCitta = ''; this.newCap = '';
    this.newProvincia = ''; this.newPaese = 'Italia';
    this.errorMessage = '';
  }

  private async showToast(message: string, color = 'success'): Promise<void> {
    const t = await this.toastCtrl.create({ message, duration: 3000, color, position: 'bottom' });
    await t.present();
  }
}