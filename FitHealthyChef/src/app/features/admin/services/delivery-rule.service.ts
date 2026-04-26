import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import {
  DeliveryZoneRule,
  DeliveryZoneRuleRequest,
  CheckDeliveryRequest,
  CheckDeliveryResponse
} from '../models/delivery-rule.models';

@Injectable({
  providedIn: 'root'
})
export class DeliveryRuleService {
  private readonly http = inject(HttpClient);

  getAll(): Observable<DeliveryZoneRule[]> {
    return this.http.get<DeliveryZoneRule[]>(`${environment.apiBaseUrl}/admin/delivery-rules`).pipe(
      map(rules => rules.map(rule => this.normalizeRule(rule)))
    );
  }

  create(payload: DeliveryZoneRuleRequest): Observable<DeliveryZoneRule> {
    return this.http.post<DeliveryZoneRule>(`${environment.apiBaseUrl}/admin/delivery-rules`, payload).pipe(
      map(rule => this.normalizeRule(rule))
    );
  }

  update(id: string, payload: DeliveryZoneRuleRequest): Observable<DeliveryZoneRule> {
    return this.http.put<DeliveryZoneRule>(`${environment.apiBaseUrl}/admin/delivery-rules/${id}`, payload).pipe(
      map(rule => this.normalizeRule(rule))
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiBaseUrl}/admin/delivery-rules/${id}`);
  }

  check(payload: CheckDeliveryRequest): Observable<CheckDeliveryResponse> {
    return this.http.post<CheckDeliveryResponse>(`${environment.apiBaseUrl}/delivery/check`, payload);
  }

  private normalizeRule(rule: DeliveryZoneRule): DeliveryZoneRule {
    return {
      ...rule,
      postcodes: rule.postcodes ?? [],
      deliveryTypes: rule.deliveryTypes ?? [],
      deliveryDays: rule.deliveryDays ?? [],
      bulkThreshold: rule.bulkThreshold ?? null,
      notes: rule.notes ?? null
    };
  }
}
