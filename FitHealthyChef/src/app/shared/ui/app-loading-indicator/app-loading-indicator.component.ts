import { Component, inject } from '@angular/core';
import { LoadingStateService } from '../../../core/services/loading-state.service';

@Component({
  selector: 'app-loading-indicator',
  standalone: true,
  templateUrl: './app-loading-indicator.component.html',
  styleUrl: './app-loading-indicator.component.scss'
})
export class AppLoadingIndicatorComponent {
  private readonly loadingStateService = inject(LoadingStateService);

  readonly isLoading = this.loadingStateService.isLoading;
}
