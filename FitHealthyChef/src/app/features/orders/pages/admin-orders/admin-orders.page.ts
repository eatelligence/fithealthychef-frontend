import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';

import { SiteHeaderComponent } from '../../../../layout/components/site-header/site-header.component';
import { SystemNotificationComponent } from '../../../../shared/ui/system-notification/system-notification.component';
import { HomeFooterComponent } from '../../../home/components/home-footer/home-footer.component';

import { AuthStateService } from '../../../auth/data-access/auth-state.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { OrderService } from '../../data-access/order.service';
import { AdminUpdateOrderRequest, OrderResponse } from '../../models/order.models';

@Component({
  selector: 'app-admin-orders-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    SiteHeaderComponent,
    SystemNotificationComponent,
    HomeFooterComponent
  ],
  templateUrl: './admin-orders.page.html',
  styleUrl: './admin-orders.page.scss'
})
export class AdminOrdersPage implements OnInit {
  private readonly authStateService = inject(AuthStateService);
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);
  private readonly orderService = inject(OrderService);

  loading = true;
  orders: OrderResponse[] = [];
  overrideModalOpen = false;
  pendingOverrideOrder: OrderResponse | null = null;

  readonly statusOptions = [
    'PENDING_PAYMENT',
    'PREPARING',
    'READY',
    'DELIVERING',
    'COMPLETED',
    'CANCELLED'
  ];

  readonly paymentStatusOptions = [
    'PENDING',
    'PAID',
    'FAILED',
    'REFUNDED'
  ];

  readonly filters = {
    query: '',
    status: 'ALL',
    paymentStatus: 'ALL',
    manualOverride: 'ALL',
    automationState: 'ALL'
  };

  editState: Record<string, AdminUpdateOrderRequest> = {};
  savingByOrderId: Record<string, boolean> = {};

  ngOnInit(): void {
    const user = this.authStateService.currentUser();
    const roles = user?.roles ?? [];

    if (!roles.includes('MODERATOR') && !roles.includes('ADMIN')) {
      this.router.navigateByUrl('/account');
      return;
    }

    this.loadOrders();
  }

  goBackToAccount(): void {
    this.router.navigateByUrl('/account');
  }

  loadOrders(): void {
    this.loading = true;

    this.orderService.getAllOrders().subscribe({
      next: orders => {
        this.orders = orders;
        this.initializeEditState(orders);
        this.loading = false;
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to load orders.',
          'error',
          5000
        );
        this.loading = false;
      }
    });
  }

  get filteredOrders(): OrderResponse[] {
    return this.orders.filter(order => {
      const query = this.filters.query.trim().toLowerCase();

      const matchesQuery =
        !query ||
        order.id.toLowerCase().includes(query) ||
        order.email.toLowerCase().includes(query) ||
        `${order.firstName} ${order.lastName}`.toLowerCase().includes(query);

      const matchesStatus =
        this.filters.status === 'ALL' || order.status === this.filters.status;

      const matchesPaymentStatus =
        this.filters.paymentStatus === 'ALL' || order.paymentStatus === this.filters.paymentStatus;

      const matchesManualOverride =
        this.filters.manualOverride === 'ALL' ||
        (this.filters.manualOverride === 'ON' && order.manualOverride) ||
        (this.filters.manualOverride === 'OFF' && !order.manualOverride);

      const matchesAutomation =
        this.filters.automationState === 'ALL' ||
        (this.filters.automationState === 'ENABLED' && order.automationEnabled) ||
        (this.filters.automationState === 'DISABLED' && !order.automationEnabled);

      return matchesQuery && matchesStatus && matchesPaymentStatus && matchesManualOverride && matchesAutomation;
    });
  }

  trackByOrderId(_index: number, order: OrderResponse): string {
    return order.id;
  }

  getDraft(orderId: string): AdminUpdateOrderRequest {
    return this.editState[orderId];
  }

  getStatusLabel(status: string): string {
    return status.replace(/_/g, ' ');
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

  saveOrder(order: OrderResponse): void {
    const draft = this.editState[order.id];
    if (!draft) {
      return;
    }

    const changingManually =
      draft.status !== order.status ||
      draft.paymentStatus !== order.paymentStatus ||
      (draft.internalNotes ?? '') !== (order.internalNotes ?? '');

    if (changingManually && !draft.manualOverride) {
      this.pendingOverrideOrder = order;
      this.overrideModalOpen = true;
      return;
    }

    this.performOrderSave(order);
  }

  resetOrder(order: OrderResponse): void {
    this.editState[order.id] = this.buildDraft(order);
  }

  private initializeEditState(orders: OrderResponse[]): void {
    const nextState: Record<string, AdminUpdateOrderRequest> = {};

    for (const order of orders) {
      nextState[order.id] = this.buildDraft(order);
    }

    this.editState = nextState;
  }

  private buildDraft(order: OrderResponse): AdminUpdateOrderRequest {
    return {
      status: order.status,
      paymentStatus: order.paymentStatus,
      internalNotes: order.internalNotes ?? '',
      manualOverride: order.manualOverride,
      automationEnabled: order.automationEnabled
    };
  }

  confirmManualOverride(): void {
    if (!this.pendingOverrideOrder) {
      this.overrideModalOpen = false;
      return;
    }

    const order = this.pendingOverrideOrder;
    const draft = this.editState[order.id];

    if (draft) {
      draft.manualOverride = true;
      draft.automationEnabled = false;
    }

    this.overrideModalOpen = false;
    this.pendingOverrideOrder = null;

    this.performOrderSave(order);
  }

  cancelManualOverride(): void {
    this.overrideModalOpen = false;
    this.pendingOverrideOrder = null;
  }

  private performOrderSave(order: OrderResponse): void {
    const draft = this.editState[order.id];
    if (!draft) {
      return;
    }

    this.savingByOrderId[order.id] = true;

    this.orderService.adminUpdateOrder(order.id, draft).subscribe({
      next: updated => {
        this.notificationService.show('Order updated.', 'success');
        this.orders = this.orders.map(item => item.id === updated.id ? updated : item);
        this.editState[order.id] = this.buildDraft(updated);
        this.savingByOrderId[order.id] = false;
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to update order.',
          'error',
          5000
        );
        this.savingByOrderId[order.id] = false;
      }
    });
  }
}
