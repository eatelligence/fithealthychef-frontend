import { Component } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { leafOutline, arrowForwardOutline } from 'ionicons/icons';

@Component({
  selector: 'app-home-cta-banner',
  standalone: true,
  imports: [IonIcon],
  templateUrl: './home-cta-banner.component.html',
  styleUrl: './home-cta-banner.component.scss'
})
export class HomeCtaBannerComponent {
  constructor() {
    addIcons({
      leafOutline,
      arrowForwardOutline
    });
  }
}
