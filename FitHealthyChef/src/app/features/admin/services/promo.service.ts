import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  PromoCode,
  PromoCodeRequest,
  ValidatePromoCodeRequest,
  ValidatePromoCodeResponse
} from '../models/promo.models';

@Injectable({
  providedIn: 'root'
})
export class PromoService {
  private readonly http = inject(HttpClient);

  getAll(): Observable<PromoCode[]> {
    return this.http.get<PromoCode[]>(`${environment.apiBaseUrl}/admin/promos`);
  }

  create(payload: PromoCodeRequest): Observable<PromoCode> {
    return this.http.post<PromoCode>(`${environment.apiBaseUrl}/admin/promos`, payload);
  }

  update(id: string, payload: PromoCodeRequest): Observable<PromoCode> {
    return this.http.put<PromoCode>(`${environment.apiBaseUrl}/admin/promos/${id}`, payload);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiBaseUrl}/admin/promos/${id}`);
  }

  validate(payload: ValidatePromoCodeRequest): Observable<ValidatePromoCodeResponse> {
    return this.http.post<ValidatePromoCodeResponse>(`${environment.apiBaseUrl}/promos/validate`, payload);
  }
}
