import { Injectable } from '@angular/core';
import { PendingMealBuild } from '../models/pending-meal-build.model';

@Injectable({
  providedIn: 'root'
})
export class MealBuilderStateService {
  private pending: PendingMealBuild | null = null;

  setPendingBuild(payload: PendingMealBuild): void {
    this.pending = payload;
  }

  getPendingBuild(): PendingMealBuild | null {
    return this.pending;
  }

  clearPendingBuild(): void {
    this.pending = null;
  }
}
