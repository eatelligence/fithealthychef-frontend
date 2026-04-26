import { Component } from '@angular/core';
import { IonGrid, IonRow, IonCol, IonIcon } from '@ionic/angular/standalone';
import {diamondOutline, restaurantOutline, rocketOutline} from 'ionicons/icons';
import { addIcons } from 'ionicons';

@Component({
  selector: 'app-home-features-strip',
  standalone: true,
  imports: [IonGrid, IonRow, IonCol, IonIcon],
  templateUrl: './home-features-strip.component.html',
  styleUrl: './home-features-strip.component.scss'
})
export class HomeFeaturesStripComponent {
  constructor() {
    addIcons({ rocketOutline ,diamondOutline, restaurantOutline });
  }
}
