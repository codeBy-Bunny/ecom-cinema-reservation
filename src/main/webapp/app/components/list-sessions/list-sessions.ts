import { Component, computed, effect, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { FormatMediumDatePipe } from 'app/shared/date';
import { ISeance } from 'app/entities/seance/seance.model';
import { SeancesService } from 'app/entities/seance/service/seance.service';
import { MediasService } from 'app/entities/media/service/media.service';

import { CartStateService } from '../../service/cart-state.service';
import SeatSelection, { SeatSelectionResult } from '../seat-selection/seat-selection';

@Component({
  imports: [DecimalPipe, FormatMediumDatePipe],
  selector: 'jhi-list-sessions',
  styleUrl: './list-sessions.scss',
  templateUrl: './list-sessions.html',
})
export class ListSessions {
  readonly seances = signal<ISeance[]>([]);

  readonly seancesService = inject(SeancesService);
  readonly mediasService = inject(MediasService);

  private readonly router = inject(Router);
  private readonly cartState = inject(CartStateService);
  private readonly modalService = inject(NgbModal);

  readonly cartSessionIds = computed(() => new Set(this.cartState.items().map(item => item.seanceId)));

  readonly isLoading = this.seancesService.seancesResource.isLoading;

  readonly posterByFilmId = computed(() => {
    const posters = new Map<number, string>();

    for (const media of this.mediasService.medias()) {
      if (media.type === 'IMAGE' && media.principal === true && media.film?.id != null && media.url) {
        posters.set(media.film.id, media.url);
      }
    }

    return posters;
  });

  constructor() {
    this.seancesService.seancesParams.set({
      eagerload: true,
      scheduledOnly: true,
      sort: 'date,asc',
    });

    this.mediasService.mediasParams.set({
      eagerload: true,
    });

    effect(() => {
      this.seances.set(this.seancesService.seances());
    });
  }

  trackId = (seance: ISeance): number => seance.id;

  openDetails(seance: ISeance): void {
    void this.router.navigate(['/seance', seance.id, 'view']);
  }

  openSeatSelection(seance: ISeance, event: MouseEvent): void {
    event.stopPropagation();

    const modalRef = this.modalService.open(SeatSelection, {
      size: 'lg',
      centered: true,
      backdrop: 'static',
    });

    modalRef.componentInstance.seance = seance;

    const existingItem = this.cartState.items().find(item => item.seanceId === seance.id);

    modalRef.componentInstance.initialPlaceIds = existingItem?.placeIds ?? [];

    modalRef.result
      .then((result: SeatSelectionResult) => {
        this.cartState.addToCart({
          seanceId: seance.id,
          filmTitle: seance.film?.titre ?? 'Film non renseigné',
          date: seance.date?.format('YYYY-MM-DD') ?? null,
          creneau: seance.creneau ?? null,
          price: Number(seance.prix ?? 0),
          placeIds: result.placeIds,
          placeLabels: result.placeLabels,
        });
      })
      .catch(() => {
        // Modal fermé ou annulé
      });
  }

  isInCart(seance: ISeance): boolean {
    return this.cartState.isInCart(seance.id);
  }

  getSlotLabel(seance: ISeance): string {
    return seance.creneau ?? 'Horaire non renseigné';
  }

  getFilmImage(seance: ISeance): string | null {
    const filmId = seance.film?.id;

    if (filmId == null) {
      return null;
    }

    return this.posterByFilmId().get(filmId) ?? null;
  }
}
