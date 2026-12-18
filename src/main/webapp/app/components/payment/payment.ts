import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CartStateService } from '../../service/cart-state.service';

@Component({
  imports: [CommonModule, RouterLink],
  selector: 'jhi-payment',
  styleUrl: './payment.scss',
  templateUrl: './payment.html',
})
export default class Payment {
  readonly isLoading = signal(true);
  readonly isConfirmed = signal(false);
  readonly errorMessage = signal('');
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly cartState = inject(CartStateService);

  constructor() {
    const sessionId = this.route.snapshot.queryParamMap.get('session_id');
    if (!sessionId) {
      this.errorMessage.set('Session de paiement absente.');
      this.isLoading.set(false);
      return;
    }

    this.http.post('/api/payments/confirm', { sessionId }).subscribe({
      next: () => {
        this.cartState.clear();
        this.isConfirmed.set(true);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Le paiement n’a pas pu être confirmé.');
        this.isLoading.set(false);
      },
    });
  }
}
