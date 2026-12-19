import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Variant {
  id: number;
  product_id: number;
  colore: string;
  colore_hex?: string;
  taglia: string;
  quantita: number;
}

export interface Product {
  id: number;
  nome: string;
  descrizione: string;
  prezzo: number;
  immagine: string;
  disponibile: number;
  category_id: number | null;
  categoria: string | null;
  varianti?: Variant[];
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private API = 'http://localhost:3000/api/products';

  constructor(private http: HttpClient, private auth: AuthService) {}

  private headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
  }

  getAll(categoryId?: number | null): Observable<Product[]> {
    const url = categoryId ? `${this.API}?category=${categoryId}` : this.API;
    return this.http.get<Product[]>(url);
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.API}/${id}`);
  }

  create(data: Partial<Product>): Observable<Product> {
    return this.http.post<Product>(this.API, data, { headers: this.headers() });
  }

  update(id: number, data: Partial<Product>): Observable<any> {
    return this.http.patch(`${this.API}/${id}`, data, { headers: this.headers() });
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.API}/${id}`, { headers: this.headers() });
  }
}