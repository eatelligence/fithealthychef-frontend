import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Ingredient, IngredientCategory } from '../../../shared/models/ingredient.model';

@Injectable({
  providedIn: 'root'
})
export class IngredientService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/ingredients/public`;

  getIngredients(category?: IngredientCategory): Observable<Ingredient[]> {
    let params = new HttpParams();

    if (category) {
      params = params.set('category', category);
    }

    return this.http.get<Ingredient[]>(this.baseUrl, { params });
  }
}
