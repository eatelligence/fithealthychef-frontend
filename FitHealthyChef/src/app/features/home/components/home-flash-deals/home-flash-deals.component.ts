import { Component } from '@angular/core';
import { IonGrid } from '@ionic/angular/standalone';

@Component({
  selector: 'app-home-flash-deals',
  standalone: true,
  imports: [IonGrid],
  templateUrl: './home-flash-deals.component.html',
  styleUrl: './home-flash-deals.component.scss'
})
export class HomeFlashDealsComponent {
  countdown = [
    { label: 'Days', value: '00' },
    { label: 'Hrs', value: '00' },
    { label: 'Min', value: '00' },
    { label: 'Sec', value: '00' }
  ];
}
