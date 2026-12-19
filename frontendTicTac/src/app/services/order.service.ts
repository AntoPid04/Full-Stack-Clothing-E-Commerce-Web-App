import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface OrderItem {
  item_id: number;
  prodotto: string;
  quantita: number;
  prezzo_unitario: number;
  immagine: string;
  colore: string;
  taglia: string;
}

export interface Order {
  order_id: number;
  data: string;
  status: string;
  via?: string;
  citta?: string;
  cap?: string;

  nome?: string;
  cognome?: string;
  email?: string;
  items: OrderItem[];
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private API = 'http://localhost:3000/api/orders';

  constructor(private http: HttpClient, private auth: AuthService) {}

  private headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
  }

  getMyOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.API}/mine`, { headers: this.headers() });
  }

  getAllOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API}/all`, { headers: this.headers() });
  }

  getById(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.API}/${id}`, { headers: this.headers() });
  }

  createFromCart(address_id: number | null): Observable<any> {
    return this.http.post(this.API, { fromCart: true, address_id }, { headers: this.headers() });
  }

  createWithItems(address_id: number | null, items: { product_id: number; quantita: number; prezzo_unitario: number }[]): Observable<any> {
    return this.http.post(this.API, { address_id, items }, { headers: this.headers() });
  }

  updateStatus(orderId: number, status: OrderStatus): Observable<any> {
    return this.http.patch(`${this.API}/${orderId}/status`, { status }, { headers: this.headers() });
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      pending:   'In attesa',
      confirmed: 'Confermato',
      shipped:   'Spedito',
      delivered: 'Consegnato',
      cancelled: 'Annullato'
    };
    return labels[status] ?? status;
  }

  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      pending:   'warning',
      confirmed: 'primary',
      shipped:   'secondary',
      delivered: 'success',
      cancelled: 'danger'
    };
    return colors[status] ?? 'medium';
  }
}