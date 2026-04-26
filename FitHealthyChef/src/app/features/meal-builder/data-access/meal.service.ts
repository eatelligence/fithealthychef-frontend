import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  CalculateMealRequest,
  SaveMealConfigurationRequest
} from '../models/meal-request.model';
import {
  MealCalculationResponse,
  MealConfigurationResponse
} from '../models/meal-response.model';

@Injectable({
  providedIn: 'root'
})
export class MealService {
  private readonly http = inject(HttpClient);

  private readonly mealsBaseUrl = `${environment.apiBaseUrl}/meals`;
  private readonly mealConfigurationsBaseUrl = `${environment.apiBaseUrl}/meal-configurations`;

  calculate(payload: CalculateMealRequest): Observable<MealCalculationResponse> {
    return this.http.post<MealCalculationResponse>(`${this.mealsBaseUrl}/calculate`, payload);
  }

  saveMealConfiguration(payload: SaveMealConfigurationRequest): Observable<MealConfigurationResponse> {
    return this.http.post<MealConfigurationResponse>(this.mealConfigurationsBaseUrl, payload);
  }

  getMyMealConfigurations(): Observable<MealConfigurationResponse[]> {
    return this.http.get<MealConfigurationResponse[]>(`${this.mealConfigurationsBaseUrl}/my`);
  }

  getMealConfigurationById(id: string): Observable<MealConfigurationResponse> {
    return this.http.get<MealConfigurationResponse>(`${this.mealConfigurationsBaseUrl}/${id}`);
  }
}
