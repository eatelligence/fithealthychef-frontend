import { Component } from '@angular/core';
import { logoFacebook, logoInstagram, logoPinterest, logoX } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { APP_RELEASE } from '../../../../core/config/app-release.generated';

@Component({
  selector: 'app-home-footer',
  standalone: true,
  imports: [],
  templateUrl: './home-footer.component.html',
  styleUrl: './home-footer.component.scss'
})
export class HomeFooterComponent {
  readonly release = APP_RELEASE;

  shopLinks = [
    'Food & Drinks',
    'Vegan Grocery',
    'Beauty & Care',
    'Fitness & Nutrition',
    'Vegan Ready Meals'
  ];

  aboutLinks = [
    'Vegan Store',
    'Special Offers',
    'News & Recipes',
    'Contact',
    'Refund Policy',
    'Delivery Information'
  ];

  constructor() {
    addIcons({ logoFacebook, logoX, logoInstagram, logoPinterest });
  }
}
