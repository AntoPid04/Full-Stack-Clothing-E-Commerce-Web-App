import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Address {
  id: number;
  user_id: number;
  via: string;
  citta: string;
  cap: string;
  provincia?: string;
  paese: string;
}

@Injectable({ providedIn: 'root' })
export class AddressService {
  private API = 'http://localhost:3000/api/addresses';

  constructor(private http: HttpClient, private auth: AuthService) {}

  private headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
  }

  getMyAddresses(): Observable<Address[]> {
    return this.http.get<Address[]>(this.API, { headers: this.headers() });
  }

  create(data: Omit<Address, 'id' | 'user_id'>): Observable<Address> {
    return this.http.post<Address>(this.API, data, { headers: this.headers() });
  }

  update(id: number, data: Omit<Address, 'id' | 'user_id'>): Observable<any> {
    return this.http.put(`${this.API}/${id}`, data, { headers: this.headers() });
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.API}/${id}`, { headers: this.headers() });
  }
}