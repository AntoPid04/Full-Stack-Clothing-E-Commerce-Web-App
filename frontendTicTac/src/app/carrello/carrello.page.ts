import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { ToastController } from '@ionic/angular/standalone';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonCard,
  IonButton, IonButtons, IonMenuButton, IonImg, IonIcon} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { addIcons } from 'ionicons';
import { trashOutline, addOutline, removeOutline } from 'ionicons/icons';
import { CartService, CartItem, Cart } from '../services/cart.service';

@Component({
  selector: 'app-carrello',
  templateUrl: 'carrello.page.html',
  styleUrls: ['carrello.page.scss'],
  standalone: true,
  imports: [
    CurrencyPipe, FormsModule,IonHeader, IonToolbar, IonTitle, IonContent, IonCard,
    IonButton, IonButtons, IonMenuButton, IonImg, IonIcon]
})
export class CarrelloPage implements OnInit {
  cart: Cart = { items: [], totale: 0 };

  constructor(
    private cartService: CartService,
    private toastCtrl: ToastController,
    private router: Router
  ) {
    addIcons({ 'trash-outline': trashOutline, 'add-outline': addOutline, 'remove-outline': removeOutline });
  }

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.cartService.getCart().subscribe(c => this.cart = c);
  }

  increment(item: CartItem): void {
    this.cartService.updateItem(item.id, item.quantita + 1).subscribe({
      next: () => this.loadCart(),
      error: () => this.showToast('Errore', 'danger')
    });
  }

  decrement(item: CartItem): void {
    if (item.quantita <= 1) {
      this.removeItem(item);
      return;
    }
    this.cartService.updateItem(item.id, item.quantita - 1).subscribe({
      next: () => this.loadCart(),
      error: () => this.showToast('Errore', 'danger')
    });
  }

  removeItem(item: CartItem): void {
    this.cartService.removeItem(item.id).subscribe({
      next: () => { this.loadCart(); this.showToast(`"${item.nome}" rimosso`); },
      error: () => this.showToast('Errore', 'danger')
    });
  }

  goToCheckout(): void {
    this.router.navigate(['/checkout']);
  }

  private async showToast(message: string, color = 'success'): Promise<void> {
    const t = await this.toastCtrl.create({ message, duration: 2000, color, position: 'bottom' });
    await t.present();
  }
  goToProdotti() {
    this.router.navigate(['/products']);
  }
}