import { Component, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { FormatMediumDatePipe } from 'app/shared/date';
import { ISeance } from 'app/entities/seance/seance.model';
import { SeanceService } from 'app/entities/seance/service/seance.service';
import { FilmService } from 'app/entities/film/service/film.service';
import { MediasService } from 'app/entities/media/service/media.service';

import { CartStateService } from '../../service/cart-state.service';
import SeatSelection, { SeatSelectionResult } from '../seat-selection/seat-selection';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'jhi-seances-film',
  templateUrl: './seances-film.html',
  imports: [DecimalPipe, FormatMediumDatePipe, RouterLink],
})
export default class SeancesFilm {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly filmService = inject(FilmService);
  private readonly seanceService = inject(SeanceService);
  private readonly mediasService = inject(MediasService);
  private readonly cartState = inject(CartStateService);

  // L'id du film vient de l'URL : /seances/:id
  private readonly filmId = toSignal(this.route.paramMap.pipe(map(params => Number(params.get('id')))), {
    initialValue: Number(this.route.snapshot.paramMap.get('id')),
  });

  // Deux httpResource indépendants : ils partent en parallèle et se relancent si l'id change
  readonly filmResource = this.filmService.filmResource(this.filmId);
  readonly seancesResource = this.seanceService.seancesByFilmResource(this.filmId);

  readonly film = computed(() => (this.filmResource.hasValue() ? this.filmResource.value() : undefined));
  readonly seances = computed<ISeance[]>(() => (this.seancesResource.hasValue() ? this.seancesResource.value() : []));

  readonly isLoadingFilm = this.filmResource.isLoading;
  readonly isLoadingSeances = this.seancesResource.isLoading;
  readonly filmError = computed(() => this.filmResource.error() !== undefined);
  readonly seancesError = computed(() => this.seancesResource.error() !== undefined);
  private readonly modalService = inject(NgbModal);

  // Affiche principale du film
  readonly poster = computed<string | null>(() => {
    const filmId = this.filmId();
    const media = this.mediasService.medias().find(m => m.type === 'IMAGE' && m.principal === true && m.film?.id === filmId && m.url);
    return media?.url ?? null;
  });

  // Panier : dérivé du service partagé (comme dans list-sessions)
  readonly cartSessionIds = computed(() => new Set(this.cartState.items().map(item => item.seanceId)));

  constructor() {
    this.mediasService.mediasParams.set({ eagerload: true });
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

    // Les places déjà dans le panier sont présélectionnées
    const existingItem = this.cartState.items().find(item => item.seanceId === seance.id);
    modalRef.componentInstance.initialPlaceIds = existingItem?.placeIds ?? [];

    modalRef.result
      .then((result: SeatSelectionResult) => {
        this.cartState.addToCart({
          seanceId: seance.id,
          filmTitle: seance.film?.titre ?? this.film()?.titre ?? 'Film non renseigné',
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
}
