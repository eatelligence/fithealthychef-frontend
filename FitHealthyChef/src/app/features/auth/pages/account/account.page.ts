import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  personOutline, receiptOutline, logOutOutline,
  eyeOutline, eyeOffOutline,
  clipboardOutline, serverOutline, peopleOutline
} from 'ionicons/icons';
import { AuthStateService } from '../../data-access/auth-state.service';
import { HomeFooterComponent } from '../../../home/components/home-footer/home-footer.component';
import { SiteHeaderComponent } from '../../../../layout/components/site-header/site-header.component';
import { SystemNotificationComponent } from '../../../../shared/ui/system-notification/system-notification.component';
import { DeliveryAddress } from "../../../../shared/models/delivery-address.model";

type AccountSection = 'overview' | 'profile';

@Component({
  selector: 'app-account-page',
  standalone: true,
  imports: [
    IonContent,
    IonIcon,
    FormsModule,
    RouterLink,
    SiteHeaderComponent,
    SystemNotificationComponent,
    HomeFooterComponent
  ],
  templateUrl: './account.page.html',
  styleUrl: './account.page.scss'
})
export class AccountPage implements OnInit {
  private readonly authStateService = inject(AuthStateService);
  private readonly router = inject(Router);

  readonly australianStates = ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'];

  activeSection: AccountSection = 'overview';

  firstName = '';
  lastName = '';
  phone = '';

  deliveryAddress: DeliveryAddress = {
    addressLine1: '',
    addressLine2: '',
    suburb: '',
    state: '',
    postcode: '',
    deliveryType: 'RESIDENTIAL',
    deliveryNotes: ''
  };

  currentPassword = '';
  newPassword = '';

  savingProfile = signal(false);
  savingPassword = signal(false);
  showCurrentPassword = signal(false);
  showNewPassword = signal(false);

  constructor() {
    addIcons({
      personOutline, receiptOutline, logOutOutline,
      eyeOutline, eyeOffOutline,
      clipboardOutline, serverOutline, peopleOutline
    });
  }

  ngOnInit(): void {
    const user = this.authStateService.currentUser();

    if (!user) {
      this.router.navigateByUrl('/login');
      return;
    }

    this.firstName = user.firstName;
    this.lastName = user.lastName;
    this.phone = user.phone ?? '';

    this.deliveryAddress = user.deliveryAddress ?? {
      addressLine1: '',
      addressLine2: '',
      suburb: '',
      state: '',
      postcode: '',
      deliveryType: 'RESIDENTIAL',
      deliveryNotes: ''
    };
  }

  showSection(section: AccountSection): void {
    this.activeSection = this.activeSection === section ? 'overview' : section;
    setTimeout(() => {
      const el = document.getElementById('change-password');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  saveProfile(): void {
    this.savingProfile.set(true);

    this.authStateService.updateMe(
      {
        firstName: this.firstName.trim(),
        lastName: this.lastName.trim(),
        phone: this.phone.trim(),
        deliveryAddress: this.deliveryAddress
      },
      () => this.savingProfile.set(false),
      () => this.savingProfile.set(false)
    );
  }

  savePassword(): void {
    this.savingPassword.set(true);

    this.authStateService.changePassword(
      {
        currentPassword: this.currentPassword,
        newPassword: this.newPassword
      },
      () => {
        this.currentPassword = '';
        this.newPassword = '';
        this.savingPassword.set(false);
      },
      () => this.savingPassword.set(false)
    );
  }

  logout(): void {
    this.authStateService.logout(undefined,'/');
  }

  isProfileDirty(): boolean {
    const user = this.currentUser;
    if (!user) return false;

    const orig: DeliveryAddress = user.deliveryAddress ?? {
      addressLine1: '', addressLine2: '', suburb: '', state: '',
      postcode: '', deliveryType: 'RESIDENTIAL', deliveryNotes: ''
    };
    const addr = this.deliveryAddress;

    return (
      this.firstName.trim() !== (user.firstName ?? '').trim() ||
      this.lastName.trim() !== (user.lastName ?? '').trim() ||
      this.phone.trim() !== (user.phone ?? '').trim() ||
      addr.addressLine1 !== orig.addressLine1 ||
      addr.addressLine2 !== orig.addressLine2 ||
      addr.suburb !== orig.suburb ||
      addr.state !== orig.state ||
      addr.postcode !== orig.postcode ||
      addr.deliveryType !== orig.deliveryType ||
      addr.deliveryNotes !== orig.deliveryNotes
    );
  }

  resetProfile(): void {
    const user = this.currentUser;
    if (!user) return;

    this.firstName = user.firstName;
    this.lastName = user.lastName;
    this.phone = user.phone ?? '';
    this.deliveryAddress = user.deliveryAddress
      ? { ...user.deliveryAddress }
      : { addressLine1: '', addressLine2: '', suburb: '', state: '', postcode: '', deliveryType: 'RESIDENTIAL', deliveryNotes: '' };
  }

  isProfileValid(): boolean {
    return (
      this.firstName.trim().length > 0 &&
      this.lastName.trim().length > 0 &&
      this.phone.trim().length > 0
    );
  }

  isPasswordDirty(): boolean {
    return (
      this.currentPassword.trim().length > 0 ||
      this.newPassword.trim().length > 0
    );
  }

  isPasswordValid(): boolean {
    return (
      this.currentPassword.trim().length > 0 &&
      this.newPassword.trim().length >= 10
    );
  }

  get currentUser() {
    return this.authStateService.currentUser();
  }

  get passwordChangeRecommended(): boolean {
    return this.authStateService.passwordChangeRecommended();
  }

  get isModerator(): boolean {
    const roles = this.currentUser?.roles ?? [];
    return roles.includes('MODERATOR');
  }

  get isAdmin(): boolean {
    const roles = this.currentUser?.roles ?? [];
    return roles.includes('ADMIN');
  }

  get canManageDatabase(): boolean {
    return this.isModerator || this.isAdmin;
  }
}
