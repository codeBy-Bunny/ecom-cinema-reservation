import { Component, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { FormatMediumDatePipe } from 'app/shared/date';
import { IFilm } from 'app/entities/film/film.model';
import { ISeance } from 'app/entities/seance/seance.model';
import { SeanceService } from 'app/entities/seance/service/seance.service';
import { MediasService } from 'app/entities/media/service/media.service';

import { CartStateService } from '../../service/cart-state.service';
import SeatSelection, { SeatSelectionResult } from '../seat-selection/seat-selection';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

// Le backend renvoie le film complet dans chaque séance (SeanceScheduledDTO),
// mais le modèle TypeScript n'en déclare qu'une partie : on précise ce qu'on affiche.
type FilmSummary = Pick<IFilm, 'id' | 'titre' | 'genre' | 'duree'>;

interface FilmSessions {
  film: FilmSummary;
  seances: ISeance[];
}

@Component({
  selector: 'jhi-upcoming-sessions',
  templateUrl: './upcoming-sessions.html',
  imports: [DecimalPipe, FormatMediumDatePipe, RouterLink],
})
export default class UpcomingSessions {
  private readonly seanceService = inject(SeanceService);
  private readonly mediasService = inject(MediasService);
  private readonly cartState = inject(CartStateService);

  // Séances programmées des 7 prochains jours, déjà triées par date par le backend
  readonly seancesResource = this.seanceService.upcomingSeancesResource();
  readonly seances = computed<ISeance[]>(() => (this.seancesResource.hasValue() ? this.seancesResource.value() : []));
  readonly isLoading = this.seancesResource.isLoading;
  readonly hasError = computed(() => this.seancesResource.error() !== undefined);
  private readonly modalService = inject(NgbModal);

  // Regroupe par film. Map conserve l'ordre d'insertion : les films sont classés par leur
  // première séance, et les séances de chaque film restent triées par date.
  readonly groups = computed<FilmSessions[]>(() => {
    const byFilm = new Map<number, FilmSessions>();
    for (const seance of this.seances()) {
      const film = seance.film as FilmSummary | null | undefined;
      if (film?.id == null) {
        continue;
      }
      let group = byFilm.get(film.id);
      if (!group) {
        group = { film, seances: [] };
        byFilm.set(film.id, group);
      }
      group.seances.push(seance);
    }
    return [...byFilm.values()];
  });

  // Map film ID -> URL de l'affiche principale (même logique que list-sessions)
  readonly posterByFilmId = computed(() => {
    const posters = new Map<number, string>();
    for (const media of this.mediasService.medias()) {
      if (media.type === 'IMAGE' && media.principal === true && media.film?.id != null && media.url) {
        posters.set(media.film.id, media.url);
      }
    }
    return posters;
  });

  readonly cartSessionIds = computed(() => new Set(this.cartState.items().map(item => item.seanceId)));

  constructor() {
    this.mediasService.mediasParams.set({ eagerload: true });
  }

  trackFilm = (group: FilmSessions): number => group.film.id;
  trackSeance = (seance: ISeance): number => seance.id;

  getPoster(film: FilmSummary): string | null {
    return this.posterByFilmId().get(film.id) ?? null;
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

  isFull(seance: ISeance): boolean {
    return seance.placesRestantes === 0;
  }

  getSlotLabel(seance: ISeance): string {
    return seance.creneau ?? 'Horaire non renseigné';
  }
}
