import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { SiteHeaderComponent } from '../../../../layout/components/site-header/site-header.component';
import { SystemNotificationComponent } from '../../../../shared/ui/system-notification/system-notification.component';
import { HomeFooterComponent } from '../../../home/components/home-footer/home-footer.component';
import { NotificationService } from '../../../../core/services/notification.service';
import { AdminUsersService } from '../../../../core/services/admin-users.service';

type RoleFilter = 'ALL' | 'ADMIN' | 'MODERATOR' | 'USER';
type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  active: boolean;
  roles: string[];
}

@Component({
  selector: 'app-admin-users-page',
  standalone: true,
  imports: [
    IonContent,
    FormsModule,
    SiteHeaderComponent,
    SystemNotificationComponent,
    HomeFooterComponent
  ],
  templateUrl: './admin-users.page.html',
  styleUrl: './admin-users.page.scss'
})
export class AdminUsersPage implements OnInit {
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);
  private readonly adminUsersService = inject(AdminUsersService);

  users: AdminUser[] = [];
  loading = false;
  searchTerm = '';
  roleFilter: RoleFilter = 'ALL';
  statusFilter: StatusFilter = 'ALL';
  updatingUserIds = new Set<string>();

  ngOnInit(): void {
    this.loadUsers();
  }

  goBackToAccount(): void {
    this.router.navigateByUrl('/account');
  }

  loadUsers(): void {
    this.loading = true;

    this.adminUsersService.getAll().subscribe({
      next: users => {
        this.users = users;
        this.loading = false;
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to load users.',
          'error',
          5000
        );
        this.loading = false;
      }
    });
  }

  get filteredUsers(): AdminUser[] {
    const query = this.searchTerm.trim().toLowerCase();

    return this.users.filter(user => {
      const matchesSearch =
        !query ||
        this.getFullName(user).toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query);

      const matchesRole =
        this.roleFilter === 'ALL' || user.roles.includes(this.roleFilter);

      const matchesStatus =
        this.statusFilter === 'ALL' ||
        (this.statusFilter === 'ACTIVE' && user.active) ||
        (this.statusFilter === 'INACTIVE' && !user.active);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }

  get activeUsersCount(): number {
    return this.users.filter(user => user.active).length;
  }

  get inactiveUsersCount(): number {
    return this.users.filter(user => !user.active).length;
  }

  get adminUsersCount(): number {
    return this.users.filter(user => user.roles.includes('ADMIN')).length;
  }

  get moderatorUsersCount(): number {
    return this.users.filter(user => user.roles.includes('MODERATOR')).length;
  }

  get hasActiveFilters(): boolean {
    return (
      !!this.searchTerm.trim() ||
      this.roleFilter !== 'ALL' ||
      this.statusFilter !== 'ALL'
    );
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.roleFilter = 'ALL';
    this.statusFilter = 'ALL';
  }

  getFullName(user: AdminUser): string {
    const fullName = `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();
    return fullName || user.email;
  }

  getInitials(user: AdminUser): string {
    const source = this.getFullName(user);
    return source
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('');
  }

  isProtectedAdmin(user: AdminUser): boolean {
    return user.roles.includes('ADMIN');
  }

  isUpdating(user: AdminUser): boolean {
    return this.updatingUserIds.has(user.id);
  }

  toggleModerator(user: AdminUser): void {
    const hasModerator = user.roles.includes('MODERATOR');

    const roles = hasModerator
      ? user.roles.filter(role => role !== 'MODERATOR')
      : [...user.roles, 'MODERATOR'];

    this.updateUser(user, {
      active: user.active,
      roles
    });
  }

  toggleActive(user: AdminUser): void {
    this.updateUser(user, {
      active: !user.active,
      roles: user.roles
    });
  }

  private updateUser(user: AdminUser, payload: { active: boolean; roles: string[] }): void {
    if (this.updatingUserIds.has(user.id)) {
      return;
    }

    this.setUpdating(user.id, true);

    this.adminUsersService.update(user.id, payload).subscribe({
      next: () => {
        this.notificationService.show('User updated.', 'success');
        this.loadUsers();
        this.setUpdating(user.id, false);
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to update user.',
          'error',
          5000
        );
        this.setUpdating(user.id, false);
      }
    });
  }

  private setUpdating(userId: string, updating: boolean): void {
    const next = new Set(this.updatingUserIds);

    if (updating) {
      next.add(userId);
    } else {
      next.delete(userId);
    }

    this.updatingUserIds = next;
  }
}
