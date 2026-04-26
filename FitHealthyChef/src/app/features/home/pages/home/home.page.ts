import { Component } from '@angular/core';
import { IonContent } from '@ionic/angular/standalone';
import { HomeHeroComponent } from '../../components/home-hero/home-hero.component';
import { HomeFeaturesStripComponent } from '../../components/home-features-strip/home-features-strip.component';
import { HomeCategoriesComponent } from '../../components/home-categories/home-categories.component';
import { HomePromoBannerComponent } from '../../components/home-promo-banner/home-promo-banner.component';
import { HomeFlashDealsComponent } from '../../components/home-flash-deals/home-flash-deals.component';
import { HomeBestSellingComponent } from '../../components/home-best-selling/home-best-selling.component';
import { HomeTestimonialsComponent } from '../../components/home-testimonials/home-testimonials.component';
import { HomeCtaBannerComponent } from '../../components/home-cta-banner/home-cta-banner.component';
import { HomeFooterComponent } from '../../components/home-footer/home-footer.component';
import {SiteHeaderComponent} from "../../../../layout/components/site-header/site-header.component";
import {SystemNotificationComponent} from "../../../../shared/ui/system-notification/system-notification.component";

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    IonContent,
    HomeHeroComponent,
    HomeFeaturesStripComponent,
    HomeCategoriesComponent,
    HomePromoBannerComponent,
    HomeFlashDealsComponent,
    HomeBestSellingComponent,
    HomeTestimonialsComponent,
    HomeCtaBannerComponent,
    HomeFooterComponent,
    SiteHeaderComponent,
    SystemNotificationComponent
  ],
})
export class HomePage {
  constructor() {}
}
