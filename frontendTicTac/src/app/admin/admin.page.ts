import { Component, OnInit } from '@angular/core';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlertController, ToastController } from '@ionic/angular/standalone';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader,
  IonCardTitle, IonCardContent, IonButton, IonButtons, IonMenuButton,
  IonBadge, IonSelect, IonSelectOption, IonSegment, IonSegmentButton, IonLabel,
  IonItem, IonModal, IonInput, IonTextarea,IonIcon } from '@ionic/angular/standalone';
import { AuthService } from '../services/auth.service';
import { OrderService, Order, OrderStatus } from '../services/order.service';
import { ProductService, Product } from '../services/product.service';
import { CategoryService, Category } from '../services/category.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { addIcons } from 'ionicons';
import { trashOutline} from 'ionicons/icons';

@Component({
  selector: 'app-admin',
  templateUrl: 'admin.page.html',
  styleUrls: ['admin.page.scss'],
  standalone: true,
  imports: [
    DatePipe, CurrencyPipe, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader,
    IonCardTitle, IonCardContent, IonButton, IonButtons, IonMenuButton,
    IonBadge, IonSelect, IonSelectOption, IonSegment, IonSegmentButton,
    IonLabel, IonItem, IonModal, IonInput, IonTextarea, IonIcon]
})
export class AdminPage implements OnInit {
  activeSegment = 'ordini';
  orders: any[] = [];
  products: Product[] = [];
  categories: Category[] = [];

  isProductModalOpen = false;
  isEditMode = false;
  currentProductId: number | null = null;

  productForm = {
    nome: '',
    descrizione: '',
    prezzo: '' as any,
    immagine: '',
    category_id: null as number | null,
    varianti: [] as Array<{ colore: string, colore_hex: string, taglia: string, quantita: number }>
  };

  readonly statusOptions: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

  constructor(
    private auth: AuthService,
    private orderService: OrderService,
    private productService: ProductService,
    private categoryService: CategoryService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private http: HttpClient
  )  {
      addIcons({ 'trash-outline': trashOutline});
    }

  ngOnInit(): void {
    this.loadOrders();
    this.loadProducts();
    this.loadCategories();
  }

  loadOrders(): void {
    this.orderService.getAllOrders().subscribe(o => this.orders = o);
  }

  loadProducts(): void {
    this.productService.getAll().subscribe(p => this.products = p);
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe(c => this.categories = c);
  }

  getStatusLabel(s: string): string { return this.orderService.getStatusLabel(s); }
  getStatusColor(s: string): string { return this.orderService.getStatusColor(s); }

  calcolaTotale(order: any): number {
    return order.items?.reduce((sum: number, i: any) => sum + i.prezzo_unitario * i.quantita, 0) ?? 0;
  }

  updateOrderStatus(orderId: number, status: string): void {
    this.orderService.updateStatus(orderId, status as OrderStatus).subscribe({
      next: () => { this.loadOrders(); this.showToast('Stato aggiornato'); },
      error: () => this.showToast('Errore aggiornamento stato', 'danger')
    });
  }

  addVariantRow() {
    this.productForm.varianti.push({ colore: '', colore_hex: '#000000', taglia: '', quantita: 0});
  }

  removeVariantRow(index: number) {
    this.productForm.varianti.splice(index, 1);
  }

  addProduct(): void {
    this.isEditMode = false;
    this.currentProductId = null;

    this.productForm = {
      nome: '',
      descrizione: '',
      prezzo: '',
      immagine: '',
      category_id: null,
      varianti: []
    };
    this.isProductModalOpen = true;
  }

  editProduct(p: Product): void {
    this.isEditMode = true;
    this.currentProductId = p.id;

    this.productService.getById(p.id).subscribe({
      next: (full) => {
        this.productForm = {
          nome: full.nome,
          descrizione: full.descrizione || '',
          prezzo: full.prezzo,
          immagine: full.immagine || '',
          category_id: (full as any).category_id || null,
          varianti: full.varianti
            ? full.varianti.map(v => ({
                colore: v.colore,
                colore_hex: v.colore_hex || '#000000',
                taglia: v.taglia,
                quantita: v.quantita ?? 0
              }))
            : []
        };
        this.isProductModalOpen = true;
      },
      error: () => this.showToast('Errore nel caricamento del prodotto', 'danger')
    });
  }

  closeProductModal(): void {
    this.isProductModalOpen = false;
  }

  saveProduct(): void {
    if (!this.productForm.nome || this.productForm.prezzo === undefined || this.productForm.prezzo === '') {
      this.showToast('Nome e prezzo sono obbligatori', 'danger');
      return;
    }

    if (!this.productForm.category_id) {
      this.showToast('Seleziona una categoria valida tra quelle esistenti', 'danger');
      return;
    }

    const prezzoNumerico = parseFloat(this.productForm.prezzo);
    if (isNaN(prezzoNumerico) || prezzoNumerico < 0) {
      this.showToast('Il prezzo inserito non è valido', 'danger');
      return;
    }

   
    const variantiValide = this.productForm.varianti
      .filter(v => v.colore.trim() && v.taglia.trim())
      .map(v => ({
        colore: v.colore.trim(),
        colore_hex: v.colore_hex || '#cccccc',
        taglia: v.taglia.trim(),
        quantita: Number(v.quantita) || 0
      }));

    const payload: any = {
      nome: this.productForm.nome,
      descrizione: this.productForm.descrizione,
      prezzo: prezzoNumerico,
      immagine: this.productForm.immagine,
      category_id: this.productForm.category_id,
      varianti: variantiValide
    };

    if (this.isEditMode && this.currentProductId) {
      this.productService.update(this.currentProductId, payload).subscribe({
        next: () => {
          this.loadProducts();
          this.showToast('Prodotto aggiornato');
          this.closeProductModal();
        },
        error: (err) => this.showToast(err.error?.message ?? 'Errore durante l\'aggiornamento', 'danger')
      });
    } else {
      this.productService.create(payload).subscribe({
        next: () => {
          this.loadProducts();
          this.showToast('Prodotto aggiunto');
          this.closeProductModal();
        },
        error: (err) => this.showToast(err.error?.message ?? 'Errore durante l\'aggiunta', 'danger')
      });
    }
  }

  async deleteProduct(p: Product): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Elimina prodotto',
      message: `Eliminare "${p.nome}"? Il prodotto non sarà più visibile nello shop.`,
      buttons: [
        { text: 'Annulla', role: 'cancel' },
        {
          text: 'Elimina', role: 'destructive',
          handler: () => {
            this.productService.delete(p.id).subscribe({
              next: () => { this.loadProducts(); this.showToast('Prodotto eliminato'); },
              error: () => this.showToast('Errore', 'danger')
            });
          }
        }
      ]
    });
    await alert.present();
  }

  async addCategory(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Nuova Categoria',
      inputs: [{ name: 'nome', placeholder: 'Nome categoria' }],
      buttons: [
        { text: 'Annulla', role: 'cancel' },
        {
          text: 'Aggiungi',
          handler: (data) => {
            if (!data.nome) return false;
            const headers = new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
            this.http.post('http://localhost:3000/api/categories', { nome: data.nome }, { headers }).subscribe({
              next: () => { this.loadCategories(); this.showToast('Categoria aggiunta'); },
              error: (err) => this.showToast(err.error?.message ?? 'Errore', 'danger')
            });
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  async editCategory(c: Category): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Modifica Categoria',
      inputs: [{ name: 'nome', value: c.nome, placeholder: 'Nome categoria' }],
      buttons: [
        { text: 'Annulla', role: 'cancel' },
        {
          text: 'Salva',
          handler: (data) => {
            if (!data.nome) return false;
            const headers = new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
            this.http.put(`http://localhost:3000/api/categories/${c.id}`, { nome: data.nome }, { headers }).subscribe({
              next: () => { this.loadCategories(); this.showToast('Categoria aggiornata'); },
              error: (err) => this.showToast(err.error?.message ?? 'Errore durante l\'aggiornamento', 'danger')
            });
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  async deleteCategory(c: Category): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Elimina Categoria',
      message: `Sei sicuro di voler eliminare la categoria "${c.nome}"?`,
      buttons: [
        { text: 'Annulla', role: 'cancel' },
        {
          text: 'Elimina',
          role: 'destructive',
          handler: () => {
            const headers = new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
            this.http.delete(`http://localhost:3000/api/categories/${c.id}`, { headers }).subscribe({
              next: () => { this.loadCategories(); this.showToast('Categoria eliminata'); },
              error: (err) => this.showToast(err.error?.message ?? 'Errore durante l\'eliminazione', 'danger')
            });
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
}