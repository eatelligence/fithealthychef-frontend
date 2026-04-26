import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { IngredientService } from '../../../ingredients/data-access/ingredient.service';
import { MealService } from '../../data-access/meal.service';
import { Ingredient, ProteinType } from '../../../../shared/models/ingredient.model';
import {
  CalculateMealRequest,
  MealItemRequest,
  SaveMealConfigurationRequest
} from '../../models/meal-request.model';
import { MealCalculationResponse } from '../../models/meal-response.model';

type BuilderSection = 'PROTEIN' | 'SIDE' | 'SAUCE' | 'EXTRA' | 'INFO';
type ChangedField = 'protein' | 'sideOne' | 'sideTwo' | 'sauce' | 'extra';

@Component({
  selector: 'app-meal-builder-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './meal-builder-form.component.html',
  styleUrl: './meal-builder-form.component.scss'
})
export class MealBuilderFormComponent implements OnInit {
  private readonly ingredientService = inject(IngredientService);
  private readonly mealService = inject(MealService);

  @Input({ required: true }) productId!: string;

  @Output() calculationChange = new EventEmitter<MealCalculationResponse | null>();
  @Output() requestChange = new EventEmitter<SaveMealConfigurationRequest | null>();

  proteins: Ingredient[] = [];
  sides: Ingredient[] = [];
  sauces: Ingredient[] = [];
  extras: Ingredient[] = [];

  proteinId = '';
  proteinGrams = 150;

  sideOneId = '';
  sideOneGrams = 150;

  sideTwoId = '';
  sideTwoGrams = 150;

  sauceId = '';
  sauceQuantity = 1;

  extraIds: string[] = [];

  calculation: MealCalculationResponse | null = null;
  calculating = false;
  errorMessage = '';

  readonly portionOptions = [50, 100, 150, 200, 250];

  selectedProteinFilter: 'ALL' | ProteinType = 'ALL';
  readonly proteinFilters: Array<'ALL' | ProteinType> = [
    'ALL',
    'CHICKEN',
    'BEEF',
    'FISH',
    'VEGAN',
    'LAMB',
    'TURKEY',
    'OTHER'
  ];

  activeSection: BuilderSection = 'PROTEIN';

  get completedCoreSelections(): number {
    let count = 0;
    if (this.proteinId) {
      count++;
    }
    if (this.sideOneId || this.sideTwoId) {
      count++;
    }
    if (this.sauceId) {
      count++;
    }
    return count;
  }

  get completionPercent(): number {
    return Math.round((this.completedCoreSelections / 3) * 100);
  }

  ngOnInit(): void {
    this.loadIngredients();
  }

  toggleSection(section: BuilderSection): void {
    this.activeSection = section;
  }

  onSelectionChange(changedField: ChangedField = 'extra'): void {
    this.syncDependentSelections(changedField);
    this.recalculate();
  }

  onExtraToggle(extraId: string, checked: boolean): void {
    if (checked) {
      if (!this.extraIds.includes(extraId)) {
        this.extraIds = [...this.extraIds, extraId];
      }
    } else {
      this.extraIds = this.extraIds.filter(id => id !== extraId);
    }

    this.recalculate();
  }

  isExtraSelected(extraId: string): boolean {
    return this.extraIds.includes(extraId);
  }

  getIngredientNameById(id: string): string {
    if (!id) {
      return '';
    }

    const all = [...this.proteins, ...this.sides, ...this.sauces, ...this.extras];
    return all.find(item => item.id === id)?.name ?? '';
  }

  get filteredProteins(): Ingredient[] {
    if (this.selectedProteinFilter === 'ALL') {
      return this.proteins;
    }

    return this.proteins.filter(
      protein => protein.proteinType === this.selectedProteinFilter
    );
  }

  get selectedProteinTypes(): string[] {
    const protein = this.proteins.find(item => item.id === this.proteinId);
    return protein?.proteinType ? [protein.proteinType] : [];
  }

  get selectedSauce(): Ingredient | null {
    return this.sauces.find(item => item.id === this.sauceId) ?? null;
  }

  setProteinFilter(filter: 'ALL' | ProteinType): void {
    this.selectedProteinFilter = filter;

    const filtered = this.filteredProteins;

    if (!filtered.some(item => item.id === this.proteinId)) {
      this.proteinId = filtered.length ? filtered[0].id : '';
    }

    this.recalculate();
  }

  increaseSauceQuantity(): void {
    this.sauceQuantity += 1;
    this.recalculate();
  }

  decreaseSauceQuantity(): void {
    if (this.sauceQuantity <= 1) {
      return;
    }

    this.sauceQuantity -= 1;
    this.recalculate();
  }

  onSauceQuantityInput(value: number | string): void {
    const parsedValue = Number(value);
    this.sauceQuantity = Number.isFinite(parsedValue) ? parsedValue : 1;
    this.recalculate();
  }

  getIngredientTagIcon(tag: string): string {
    switch (tag) {
      case 'VEGAN':
        return 'assets/icons/vegan.svg';
      case 'GLUTEN_FREE':
        return 'assets/icons/gluten-free.svg';
      case 'DAIRY_FREE':
        return 'assets/icons/dairy-free.svg';
      default:
        return '';
    }
  }

  private loadIngredients(): void {
    this.ingredientService.getIngredients().subscribe({
      next: ingredients => {
        this.proteins = ingredients.filter(item => item.category === 'PROTEIN');
        this.sides = ingredients.filter(item => item.category === 'SIDE');
        this.sauces = ingredients.filter(item => item.category === 'SAUCE');
        this.extras = ingredients.filter(item => item.category === 'EXTRA');

        if (this.proteins.length) {
          this.proteinId = this.proteins[0].id;
        }

        if (this.sides.length >= 2) {
          this.sideOneId = this.sides[0].id;
          this.sideTwoId = this.sides[1].id;
        } else if (this.sides.length === 1) {
          this.sideOneId = this.sides[0].id;
          this.sideTwoId = '';
        }

        if (this.sauces.length) {
          this.sauceId = this.sauces[0].id;
        }

        this.recalculate();
      },
      error: err => {
        console.error('Failed to load ingredients', err);
        this.errorMessage = 'Failed to load ingredients.';
      }
    });
  }

  private recalculate(): void {
    this.normalizeSelections();

    const items = this.buildItems();

    if (!this.productId) {
      this.calculation = null;
      this.errorMessage = '';
      this.calculationChange.emit(null);
      this.requestChange.emit(null);
      return;
    }

    if (!this.hasMinimumValidConfiguration()) {
      this.calculation = null;
      this.errorMessage = '';
      this.calculationChange.emit(null);
      this.requestChange.emit(null);
      return;
    }

    const payload: CalculateMealRequest = { items };

    this.calculating = true;
    this.errorMessage = '';

    this.mealService.calculate(payload).subscribe({
      next: response => {
        this.calculation = response;
        this.calculationChange.emit(response);

        this.requestChange.emit({
          productId: this.productId,
          items
        });

        this.calculating = false;
      },
      error: err => {
        console.error('Failed to calculate meal', err);

        this.calculation = null;
        this.calculationChange.emit(null);
        this.requestChange.emit(null);

        if (err?.error?.message) {
          this.errorMessage = err.error.message;
        } else {
          this.errorMessage = 'Unable to calculate meal right now.';
        }

        this.calculating = false;
      }
    });
  }

  private buildItems(): MealItemRequest[] {
    const items: MealItemRequest[] = [];

    const pushIfValid = (item: MealItemRequest | null): void => {
      if (!item?.ingredientId) {
        return;
      }

      const alreadyExists = items.some(existingItem => existingItem.ingredientId === item.ingredientId);
      if (alreadyExists) {
        return;
      }

      items.push(item);
    };

    pushIfValid(this.buildGramItem(this.proteinId, this.proteinGrams));
    pushIfValid(this.buildGramItem(this.sideOneId, this.sideOneGrams));
    pushIfValid(this.buildGramItem(this.sideTwoId, this.sideTwoGrams));

    if (this.sauceId) {
      pushIfValid({
        ingredientId: this.sauceId,
        qty: this.sauceQuantity
      });
    }

    for (const extraId of this.extraIds) {
      pushIfValid(this.buildGramItem(extraId, 50));
    }

    return items;
  }

  private buildGramItem(ingredientId: string, grams: number): MealItemRequest | null {
    if (!ingredientId) {
      return null;
    }

    return {
      ingredientId,
      grams
    };
  }

  private hasMinimumValidConfiguration(): boolean {
    const hasProtein = !!this.proteinId;
    const hasAtLeastOneSide = !!this.sideOneId || !!this.sideTwoId;

    return hasProtein && hasAtLeastOneSide;
  }

  private normalizeSelections(): void {
    if (this.sideOneId && this.sideTwoId && this.sideOneId === this.sideTwoId) {
      this.sideTwoId = '';
    }

    if (!Number.isFinite(this.sauceQuantity) || this.sauceQuantity < 1) {
      this.sauceQuantity = 1;
      return;
    }

    this.sauceQuantity = Math.floor(this.sauceQuantity);
  }

  private syncDependentSelections(changedField: ChangedField = 'extra'): void {
    if (changedField === 'sideOne' || changedField === 'sideTwo') {
      this.normalizeSelections();
    }
  }
}
