import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { ToastController } from '@ionic/angular/standalone';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader,
  IonCardTitle, IonCardContent, IonButton, IonButtons, IonMenuButton,
  IonItem, IonInput, IonBadge, IonSegment, IonSegmentButton, IonText, IonIcon} from '@ionic/angular/standalone';
import { AuthService } from '../services/auth.service';
import { OrderService, Order } from '../services/order.service';
import { AddressService, Address } from '../services/address.service';
import { AlertController } from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';
import { eyeOutline, eyeOffOutline, checkmarkCircleOutline, closeCircleOutline } from 'ionicons/icons';

@Component({
  selector: 'app-area-personale',
  templateUrl: 'area-personale.page.html',
  styleUrls: ['area-personale.page.scss'],
  standalone: true,
  imports: [
    FormsModule, DatePipe, CurrencyPipe,
    IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader,
    IonCardTitle, IonCardContent, IonButton, IonButtons, IonMenuButton,
    IonItem, IonInput, IonBadge, IonSegment, IonSegmentButton, IonText, IonIcon]
})
export class AreaPersonalePage implements OnInit {
  activeSegment = 'ordini';
  orders: Order[] = [];
  addresses: Address[] = [];
  profile: any = {};
  nome = '';
  cognome = '';
  email = '';
  passwordAttuale = '';
  nuovaPassword = '';
  profileError = '';
  profileSuccess = '';

  showPasswordAttuale = false;
  showNuovaPassword = false;

  editingAddressId: number | null = null;
  editVia = '';
  editCitta = '';
  editCap = '';
  editProvincia = '';
  editPaese = 'Italia';

  constructor(
    public auth: AuthService,
    private orderService: OrderService,
    private addressService: AddressService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private router: Router
  ) {
    addIcons({ eyeOutline, eyeOffOutline, checkmarkCircleOutline, closeCircleOutline });
  }

  ngOnInit(): void {
    this.loadOrders();
    this.loadAddresses();
    this.loadProfile();
  }

  loadOrders(): void {
    this.orderService.getMyOrders().subscribe(o => this.orders = o);
  }

  loadAddresses(): void {
    this.addressService.getMyAddresses().subscribe(a => this.addresses = a);
  }

  loadProfile(): void {
    this.auth.getProfile().subscribe(p => {
      this.profile = p;
      this.nome = p.nome;
      this.cognome = p.cognome;
      this.email = p.email;
    });
  }

  calcolaTotale(order: Order): number {
    return order.items?.reduce((sum, i) => sum + i.prezzo_unitario * i.quantita, 0) ?? 0;
  }

  getStatusLabel(s: string): string { return this.orderService.getStatusLabel(s); }
  getStatusColor(s: string): string { return this.orderService.getStatusColor(s); }


  togglePasswordAttuale(): void { this.showPasswordAttuale = !this.showPasswordAttuale; }
  toggleNuovaPassword(): void   { this.showNuovaPassword  = !this.showNuovaPassword;  }

  get npHasMinLength(): boolean { return this.nuovaPassword.length >= 6; }
  get npHasMaxLength(): boolean { return this.nuovaPassword.length > 0 && this.nuovaPassword.length <= 30; }
  get npHasUppercase(): boolean { return /[A-Z]/.test(this.nuovaPassword); }
  get npHasLowercase(): boolean { return /[a-z]/.test(this.nuovaPassword); }
  get npHasNumber():    boolean { return /\d/.test(this.nuovaPassword); }
  get npHasSymbol():    boolean { return /[^A-Za-z0-9]/.test(this.nuovaPassword); }
  get isEmailValid(): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email);
  }
  get isNuovaPasswordValid(): boolean {
    if (!this.nuovaPassword) return true;
    const maxValido = this.nuovaPassword.length <= 30;
    return this.npHasMinLength && maxValido && this.npHasUppercase &&
          this.npHasLowercase && this.npHasNumber && this.npHasSymbol;
  }
  updateProfile(): void {
    this.profileError = '';
    this.profileSuccess = '';
    if (!this.isEmailValid) {
      this.profileError = 'Inserisci un indirizzo email valido.';
      return;
    }
    if (!this.isNuovaPasswordValid) {
      this.profileError = 'La nuova password non soddisfa i requisiti richiesti.';
      return;
    }
    const data: any = { nome: this.nome, cognome: this.cognome, email: this.email };
    if (this.nuovaPassword) {
      data.password = this.passwordAttuale;
      data.nuovaPassword = this.nuovaPassword;
    }
    this.auth.updateProfile(data).subscribe({
      next: () => {
        this.profileSuccess = 'Profilo aggiornato con successo';
        this.passwordAttuale = '';
        this.nuovaPassword = '';
      },
      error: (err) => this.profileError = err.error?.message ?? 'Errore nell\'aggiornamento'
    });
  }

  startEditAddress(a: Address): void {
    this.editingAddressId = a.id;
    this.editVia       = a.via;
    this.editCitta     = a.citta;
    this.editCap       = a.cap;
    this.editProvincia = a.provincia ?? '';
    this.editPaese     = a.paese;
  }

  cancelEditAddress(): void {
    this.editingAddressId = null;
  }

  saveEditAddress(): void {
    if (!this.editVia || !this.editCitta || !this.editCap) {
      this.showToast('Via, città e CAP sono obbligatori', 'warning');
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
      error: () => this.showToast('Errore nell\'aggiornamento', 'danger')
    });
  }
  
  async deleteAddress(a: Address): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Elimina indirizzo',
      message: `Eliminare "${a.via}, ${a.citta}"?`,
      buttons: [
        { text: 'Annulla', role: 'cancel' },
        {
          text: 'Elimina', role: 'destructive',
          handler: () => {
            this.addressService.delete(a.id).subscribe({
              next: () => { this.loadAddresses(); this.showToast('Indirizzo eliminato'); },
              error: () => this.showToast('Errore', 'danger')
            });
          }
        }
      ]
    });
    await alert.present();
  }

  async addAddress(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Nuovo indirizzo',
      inputs: [
        { name: 'via',       placeholder: 'Via e numero civico' },
        { name: 'citta',     placeholder: 'Città' },
        { name: 'cap',       placeholder: 'CAP' },
        { name: 'provincia', placeholder: 'Provincia (opzionale)' },
      ],
      buttons: [
        { text: 'Annulla', role: 'cancel' },
        {
          text: 'Salva',
          handler: (data) => {
            if (!data.via || !data.citta || !data.cap) return false;
            this.addressService.create({ ...data, paese: 'Italia' }).subscribe({
              next: () => { this.loadAddresses(); this.showToast('Indirizzo aggiunto'); },
              error: () => this.showToast('Errore', 'danger')
            });
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  private async showToast(message: string, color = 'success'): Promise<void> {
    const t = await this.toastCtrl.create({ message, duration: 2000, color, position: 'bottom' });
    await t.present();
  }
  goToProdotti() {
    this.router.navigate(['/products']);
  }
}