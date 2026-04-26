import { Component, Input } from '@angular/core';
import { MealCalculationResponse } from '../../models/meal-response.model';

@Component({
  selector: 'app-meal-macro-summary',
  standalone: true,
  templateUrl: './meal-macro-summary.component.html',
  styleUrl: './meal-macro-summary.component.scss'
})
export class MealMacroSummaryComponent {
  @Input() calculation: MealCalculationResponse | null = null;
}
