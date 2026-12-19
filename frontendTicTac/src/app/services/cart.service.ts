import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { AuthService } from './auth.service';

export interface CartItem {
  id: number;                
  product_id: number;
  variant_id: number | null;  
  nome: string;
  descrizione: string;
  prezzo: number;
  immagine: string;
  quantita: number;
  subtotale: number;
  colore?: string;           
  taglia?: string;            
}

export interface Cart {
  items: CartItem[];
  totale: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private API = 'http://localhost:3000/api/cart';

  private cartCountSubject = new BehaviorSubject<number>(0);
  cartCount$ = this.cartCountSubject.asObservable();


  constructor(private http: HttpClient, private auth: AuthService) {}

  private headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
  }

  getCart(): Observable<Cart> {
    return this.http.get<Cart>(this.API, { headers: this.headers() }).pipe(
      tap(cart => this.cartCountSubject.next(cart.items.length))
    );
  }

  addItem(product_id: number, quantita: number = 1, variant_id: number | null = null): Observable<any> {
    const body = { product_id, quantita, variant_id };
    return this.http.post(this.API, body, { headers: this.headers() });
  }


  updateItem(cartItemId: number, quantita: number): Observable<any> {
    return this.http.patch(`${this.API}/${cartItemId}`, { quantita }, { headers: this.headers() });
  }

  removeItem(cartItemId: number): Observable<any> {
    return this.http.delete(`${this.API}/${cartItemId}`, { headers: this.headers() }).pipe(
      tap(() => this.cartCountSubject.next(Math.max(0, this.cartCountSubject.value - 1)))
    );
  }

  clearCart(): Observable<any> {
    return this.http.delete(`${this.API}/clear`, { headers: this.headers() }).pipe(
      tap(() => this.cartCountSubject.next(0))
    );
  }

  refreshCount(): void {
    if (this.auth.isLoggedIn()) {
      this.getCart().subscribe();
    } else {
      this.cartCountSubject.next(0);
    }
  }
}