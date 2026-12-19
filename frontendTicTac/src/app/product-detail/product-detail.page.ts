import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ToastController } from '@ionic/angular/standalone';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader,
  IonCardContent, IonButton, IonButtons, IonMenuButton,
  IonBackButton, IonImg, IonIcon, IonItem, IonLabel, IonTextarea, IonModal} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { star, starOutline, starHalf } from 'ionicons/icons';
import { AuthService } from '../services/auth.service';
import { ProductService, Product } from '../services/product.service';
import { CartService } from '../services/cart.service';
import { ReviewService, Review, ReviewStats } from '../services/review.service';


const CLOTHING_SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

@Component({
  selector: 'app-product-detail',
  templateUrl: 'product-detail.page.html',
  styleUrls: ['product-detail.page.scss'],
  standalone: true,
  imports: [
    FormsModule, CurrencyPipe, DatePipe,
    IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader,
    IonCardContent, IonButton, IonButtons, IonMenuButton,
    IonBackButton, IonImg, IonIcon, IonItem, IonLabel, IonTextarea, IonModal]
})
export class ProductDetailPage implements OnInit {
  product: Product | null = null;
  reviews: Review[] = [];
  reviewStats: ReviewStats = { media: null, totale: 0 };

  selectedColore: string = '';
  selectedTaglia: string = '';
  availableColors: string[] = [];
  availableSizes: string[] = [];

  newVoto: number = 5;
  newTesto: string = '';
  reviewError: string = '';
  canReview = false;

  editingReviewId: number | null = null;
  editVoto: number = 5;
  editTesto: string = '';
  editReviewError: string = '';

  currentUserId: number | null = null;
  isImageModalOpen = false;

  private colorHexByName: Record<string, string> = {};

  constructor(
    private route: ActivatedRoute,
    public auth: AuthService,
    private productService: ProductService,
    private cartService: CartService,
    private reviewService: ReviewService,
    private toastCtrl: ToastController,
    private router: Router
  ) {
    addIcons({ star, 'star-outline': starOutline, 'star-half': starHalf });
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (this.auth.isLoggedIn()) {
      this.auth.getProfile().subscribe({
        next: (p) => this.currentUserId = Number(p.id),
        error: () => {}
      });
    }

    this.productService.getById(id).subscribe({
      next: p => {
        this.product = p;

        if (this.product && (this.product as any).varianti) {
          const varianti = (this.product as any).varianti;
          this.availableColors = [...new Set(varianti.map((v: any) => v.colore))] as string[];
          const taglieUniche = [...new Set(varianti.map((v: any) => v.taglia))] as string[];
          this.availableSizes = this.sortSizes(taglieUniche);

          this.colorHexByName = {};
          varianti.forEach((v: any) => {
            if (v.colore_hex) this.colorHexByName[v.colore] = v.colore_hex;
          });

          if (this.availableColors.length > 0) {
            this.selectColore(this.availableColors[0]);
          }
        }

        if (this.auth.isLoggedIn() && !this.auth.isAdmin()) {
          this.reviewService.canReview(p.id).subscribe({
            next: res => this.canReview = res.canReview,
            error: () => this.canReview = false
          });
        }
      },
      error: () => this.router.navigate(['/products'])
    });
    this.loadReviews(id);
  }

  private sortSizes(sizes: string[]): string[] {
    const tutteNumeriche = sizes.length > 0 && sizes.every(s => !isNaN(Number(s)));
    if (tutteNumeriche) {
      return [...sizes].sort((a, b) => Number(a) - Number(b));
    }

    return [...sizes].sort((a, b) => {
      const ia = CLOTHING_SIZE_ORDER.indexOf(a.toUpperCase());
      const ib = CLOTHING_SIZE_ORDER.indexOf(b.toUpperCase());
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }

  getColorHex(colore: string): string {
    if (!colore) return '#cccccc';
    return this.colorHexByName[colore] ?? '#cccccc';
  }

  selectColore(colore: string): void {
    this.selectedColore = colore;
    this.selectedTaglia = '';
  }

  loadReviews(productId: number): void {
    this.reviewService.getByProduct(productId).subscribe(res => {
      this.reviews = res.reviews;
      this.reviewStats = res.stats;
    });
  }

  selectTaglia(taglia: string): void {
    if (this.isSizeOutOfStock(taglia)) return;
    this.selectedTaglia = taglia;
  }

  isSizeOutOfStock(taglia: string): boolean {
    if (!this.selectedColore || !this.product || !(this.product as any).varianti) return false;

    const variante = (this.product as any).varianti.find(
      (v: any) => v.colore === this.selectedColore && v.taglia === taglia
    );

    return !variante || variante.quantita <= 0;
  }

  addToCart(): void {
    if (!this.product) return;
    if (!this.auth.isLoggedIn()) { this.router.navigate(['/login']); return; }

    const haVarianti = (this.product as any).varianti && (this.product as any).varianti.length > 0;
    let variantId: number | null = null;

    if (haVarianti) {
      if (!this.selectedColore || !this.selectedTaglia) {
        this.showToast('Seleziona colore e taglia prima di procedere', 'warning');
        return;
      }

      const varianteScelta = (this.product as any).varianti.find(
        (v: any) => v.colore === this.selectedColore && v.taglia === this.selectedTaglia
      );

      if (!varianteScelta) {
        this.showToast('Questa variante non è disponibile', 'danger');
        return;
      }
      variantId = varianteScelta.id;
    }

    const itemPayload = {
      product_id: this.product.id,
      variant_id: variantId,
      quantita: 1
    };

    this.cartService.addItem(itemPayload.product_id, itemPayload.quantita, itemPayload.variant_id).subscribe({
      next: () => {
        this.cartService.refreshCount();
        this.showToast('Aggiunto al carrello');
      },
      error: () => this.showToast('Errore durante l\'aggiunta al carrello', 'danger')
    });
  }

  submitReview(): void {
    if (!this.product) return;
    this.reviewError = '';
    this.reviewService.create(this.product.id, this.newVoto, this.newTesto).subscribe({
      next: () => {
        this.newTesto = '';
        this.newVoto = 5;
        this.canReview = false;
        this.loadReviews(this.product!.id);
        this.showToast('Recensione inviata');
      },
      error: (err) => {
        this.reviewError = err.error?.message ?? 'Errore nell\'invio della recensione';
      }
    });
  }

  startEditReview(r: Review): void {
    this.editingReviewId  = r.id;
    this.editVoto         = r.voto;
    this.editTesto        = r.testo ?? '';
    this.editReviewError  = '';
  }

  cancelEditReview(): void {
    this.editingReviewId = null;
    this.editReviewError = '';
  }

  saveEditReview(): void {
    if (!this.product) return;
    this.editReviewError = '';
    this.reviewService.update(this.editingReviewId!, this.editVoto, this.editTesto).subscribe({
      next: () => {
        this.editingReviewId = null;
        this.loadReviews(this.product!.id);
        this.showToast('Recensione aggiornata');
      },
      error: (err) => {
        this.editReviewError = err.error?.message ?? 'Errore nell\'aggiornamento della recensione';
      }
    });
  }

  stars(n: number | null): string[] {
    if (!n) return Array(5).fill('star-outline');
    return Array.from({ length: 5 }, (_, i) => i < Math.round(n) ? 'star' : 'star-outline');
  }

  private async showToast(message: string, color = 'success'): Promise<void> {
    const t = await this.toastCtrl.create({ message, duration: 2000, color, position: 'bottom' });
    await t.present();
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  openImageModal(): void {
    if (this.product?.immagine) {
      this.isImageModalOpen = true;
    }
  }

  closeImageModal(): void {
    this.isImageModalOpen = false;
  }
}