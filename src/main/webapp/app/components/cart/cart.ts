import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { CartStateService } from '../../service/cart-state.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { ISeance } from 'app/entities/seance/seance.model';
import SeatSelection, { SeatSelectionResult } from '../seat-selection/seat-selection';

interface CheckoutResponse {
  checkoutUrl: string;
}

@Component({
  selector: 'jhi-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.scss',
})
export default class CartComponent implements OnInit {
  readonly isPaying = signal(false);
  readonly errorMessage = signal('');
  readonly cartState = inject(CartStateService);
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly modalService = inject(NgbModal);

  ngOnInit(): void {
    const sessionId = this.route.snapshot.queryParamMap.get('session_id');
    if (!sessionId) {
      return;
    }

    this.http.post('/api/payments/cancel', { sessionId }).subscribe({
      next: () => this.cartState.clear(),
      error: err => {
        console.error('Erreur lors de l’annulation de la réservation :', err);
        this.errorMessage.set('Impossible d’annuler la réservation.');
      },
    });
  }

  proceedToPayment(): void {
    if (this.isPaying()) {
      return;
    }

    const items = this.cartState.items().map(item => ({
      seanceId: item.seanceId,
      placeIds: item.placeIds,
    }));

    if (items.length === 0) {
      this.errorMessage.set('Votre panier est vide.');
      return;
    }

    this.isPaying.set(true);
    this.errorMessage.set('');

    this.http.post<CheckoutResponse>('/api/payments/checkout', { items }).subscribe({
      next: response => {
        if (!response.checkoutUrl) {
          this.errorMessage.set('Stripe n’a pas retourné de lien de paiement.');
          this.isPaying.set(false);
          return;
        }

        window.location.assign(response.checkoutUrl);
      },

      error: err => {
        console.error('Erreur de validation :', err);

        if (err.status === 409) {
          const detail = err.error?.detail;

          this.errorMessage.set(
            typeof detail === 'string' && detail.trim()
              ? detail
              : 'Certaines places ne sont plus disponibles. Veuillez modifier votre sélection.',
          );
        } else {
          this.errorMessage.set('Impossible de démarrer le paiement.');
        }

        this.isPaying.set(false);
      },
    });
  }
  openSeatSelection(item: {
    seanceId: number;
    filmTitle: string;
    date: string | null;
    creneau: string | null;
    price: number;
    placeIds: number[];
    placeLabels: string[];
  }): void {
    const modalRef = this.modalService.open(SeatSelection, {
      size: 'lg',
      centered: true,
      backdrop: 'static',
    });

    modalRef.componentInstance.seance = {
      id: item.seanceId,
      date: null,
      creneau: item.creneau,
      prix: item.price,
      film: {
        id: 0,
        titre: item.filmTitle,
      },
    } as ISeance;

    // Les places déjà dans le panier seront présélectionnées
    modalRef.componentInstance.initialPlaceIds = [...item.placeIds];

    modalRef.result
      .then((result: SeatSelectionResult) => {
        this.cartState.addToCart({
          ...item,
          placeIds: result.placeIds,
          placeLabels: result.placeLabels,
        });
      })
      .catch(() => {
        // L'utilisateur a fermé ou annulé le dialogue
      });
  }
}
