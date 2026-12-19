import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { ToastController } from '@ionic/angular/standalone';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader,
  IonCardTitle, IonCardContent, IonButton, IonButtons, IonMenuButton,
  IonImg, IonChip, IonLabel
} from '@ionic/angular/standalone';
import { AuthService } from '../services/auth.service';
import { ProductService, Product } from '../services/product.service';
import { CategoryService, Category } from '../services/category.service';
import { CartService } from '../services/cart.service';

@Component({
  selector: 'app-products',
  templateUrl: 'products.page.html',
  styleUrls: ['products.page.scss'],
  standalone: true,
  imports: [
    FormsModule, CurrencyPipe,
    IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader,
    IonCardTitle, IonCardContent, IonButton, IonButtons, IonMenuButton,
    IonImg, IonChip, IonLabel
  ]
})
export class ProductsPage implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  selectedCategory: number | null = null;

  constructor(
    public auth: AuthService,
    private productService: ProductService,
    private categoryService: CategoryService,
    private cartService: CartService,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe(c => this.categories = c);
  }

  loadProducts(): void {
    this.productService.getAll(this.selectedCategory).subscribe(p => this.products = p);
  }

  filterByCategory(categoryId: number | null): void {
    this.selectedCategory = categoryId;
    this.loadProducts();
  }

  goToDetail(productId: number): void {
    this.router.navigate(['/products', productId]);
  }

  addToCart(product: Product): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    this.cartService.addItem(product.id, 1).subscribe({
      next: () => {
        this.cartService.refreshCount();
        this.showToast(`"${product.nome}" aggiunto al carrello`);
      },
      error: () => this.showToast('Errore nell\'aggiunta al carrello', 'danger')
    });
  }

  private async showToast(message: string, color: string = 'success'): Promise<void> {
    const toast = await this.toastCtrl.create({ message, duration: 2000, color, position: 'bottom' });
    await toast.present();
  }
}