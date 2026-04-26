import { Component } from '@angular/core';
import { IonGrid } from '@ionic/angular/standalone';
import {RouterLink} from "@angular/router";

@Component({
  selector: 'app-home-promo-banner',
  standalone: true,
  imports: [IonGrid, RouterLink],
  templateUrl: './home-promo-banner.component.html',
  styleUrl: './home-promo-banner.component.scss'
})
export class HomePromoBannerComponent {}
