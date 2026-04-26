import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  calendarClearOutline,
  leafOutline,
  restaurantOutline,
  storefrontOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-home-categories',
  standalone: true,
  imports: [IonIcon, RouterLink],
  templateUrl: './home-categories.component.html',
  styleUrl: './home-categories.component.scss'
})
export class HomeCategoriesComponent {
  readonly categories = [
    {
      title: 'Ready Meals',
      description: 'Chef-prepared single meals for fast weekly ordering.',
      href: '/shop',
      icon: 'storefront-outline',
      cta: 'Browse menu'
    },
    {
      title: 'Custom Meals',
      description: 'Build your own plate and adjust the portions live.',
      href: '/product-detail/build-your-custom-meal',
      icon: 'restaurant-outline',
      cta: 'Build now'
    },
    {
      title: 'Meal Plan Funnel',
      description: 'Start from a goal and get guided bundle recommendations.',
      href: '/meal-plan',
      icon: 'calendar-clear-outline',
      cta: 'Start plan'
    },
    {
      title: 'Vegan Picks',
      description: 'Jump straight into plant-based meals and bundles.',
      href: '/shop',
      queryParams: { proteinType: 'VEGAN' },
      icon: 'leaf-outline',
      cta: 'See vegan'
    }
  ];

  constructor() {
    addIcons({
      calendarClearOutline,
      leafOutline,
      restaurantOutline,
      storefrontOutline
    });
  }
}
