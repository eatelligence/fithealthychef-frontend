import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Ingredient } from '../../../shared/models/ingredient.model';
import { AdminIngredientRequest } from '../../admin/models/admin-database.model';

@Injectable({
  providedIn: 'root'
})
export class AdminIngredientService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/admin/ingredients`;

  getAll(): Observable<Ingredient[]> {
    return this.http.get<Ingredient[]>(this.baseUrl);
  }

  create(payload: AdminIngredientRequest): Observable<Ingredient> {
    return this.http.post<Ingredient>(this.baseUrl, payload);
  }

  update(id: string, payload: AdminIngredientRequest): Observable<Ingredient> {
    return this.http.put<Ingredient>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  bulkCreate(payload: { items: AdminIngredientRequest[] }) {
    return this.http.post<Ingredient[]>(`${this.baseUrl}/bulk`, payload);
  }
}
