import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';

import { SiteHeaderComponent } from '../../../../layout/components/site-header/site-header.component';
import { SystemNotificationComponent } from '../../../../shared/ui/system-notification/system-notification.component';
import { HomeFooterComponent } from '../../../home/components/home-footer/home-footer.component';

import { OrderService } from '../../data-access/order.service';
import { OrderResponse } from '../../models/order.models';

@Component({
  selector: 'app-orders-page',
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    SiteHeaderComponent,
    SystemNotificationComponent,
    HomeFooterComponent
  ],
  templateUrl: './orders.page.html',
  styleUrl: './orders.page.scss'
})
export class OrdersPage implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly router = inject(Router);

  orders: OrderResponse[] = [];
  loading = true;

  readonly timelineStatuses = [
    'PENDING_PAYMENT',
    'PREPARING',
    'READY',
    'DELIVERING',
    'COMPLETED'
  ];

  goBackToAccount(): void {
    this.router.navigateByUrl('/account');
  }

  ngOnInit(): void {
    this.orderService.getMyOrders().subscribe({
      next: orders => {
        this.orders = orders;
        this.loading = false;
      },
      error: err => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  formatDate(value: string | null): string {
    if (!value) {
      return '-';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return new Intl.DateTimeFormat('en-AU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }

  getStatusLabel(status: string): string {
    return status.replace(/_/g, ' ');
  }

  timelineStepState(orderStatus: string, step: string): 'done' | 'current' | 'pending' {
    if (orderStatus === 'CANCELLED') {
      return 'pending';
    }

    const currentIndex = this.timelineStatuses.indexOf(orderStatus);
    const stepIndex = this.timelineStatuses.indexOf(step);

    if (stepIndex < 0 || currentIndex < 0) {
      return 'pending';
    }

    if (stepIndex < currentIndex) {
      return 'done';
    }

    if (stepIndex === currentIndex) {
      return 'current';
    }

    return 'pending';
  }
}
