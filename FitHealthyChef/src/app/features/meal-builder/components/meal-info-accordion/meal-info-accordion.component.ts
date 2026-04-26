import { Component, Input } from '@angular/core';

export interface MealInfoSection {
  title: string;
  lines: string[];
}

@Component({
  selector: 'app-meal-info-accordion',
  standalone: true,
  templateUrl: './meal-info-accordion.component.html',
  styleUrl: './meal-info-accordion.component.scss'
})
export class MealInfoAccordionComponent {
  @Input() sections: MealInfoSection[] = [];

  openIndex = 0;

  toggle(index: number): void {
    this.openIndex = this.openIndex === index ? -1 : index;
  }
}
