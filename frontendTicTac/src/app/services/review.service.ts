import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Review {
  id: number;
  user_id: number;
  voto: number;
  testo: string;
  data: string;
  nome: string;
  cognome: string;
}

export interface ReviewStats {
  media: number | null;
  totale: number;
}

export interface ProductReviews {
  stats: ReviewStats;
  reviews: Review[];
}

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private API = 'http://localhost:3000/api/reviews';

  constructor(private http: HttpClient, private auth: AuthService) {}

  private headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
  }

  getByProduct(productId: number): Observable<ProductReviews> {
    return this.http.get<ProductReviews>(`${this.API}/product/${productId}`);
  }

  getMyReviews(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API}/mine`, { headers: this.headers() });
  }

  create(product_id: number, voto: number, testo: string): Observable<any> {
    return this.http.post(this.API, { product_id, voto, testo }, { headers: this.headers() });
  }

  update(id: number, voto: number, testo: string): Observable<any> {
    return this.http.put(`${this.API}/${id}`, { voto, testo }, { headers: this.headers() });
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.API}/${id}`, { headers: this.headers() });
  }

  canReview(productId: number): Observable<{ canReview: boolean }> {
  return this.http.get<{ canReview: boolean }>(
    `${this.API}/can-review/${productId}`,
    { headers: this.headers() }
  );
}
}