import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { ISeance } from 'app/entities/seance/seance.model';

interface PlaceDisponibilite {
  id: number;
  numero: number;
  rangee: string;
  disponible: boolean;
}

export interface SeatSelectionResult {
  placeIds: number[];
  placeLabels: string[];
}

@Component({
  selector: 'jhi-seat-selection',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './seat-selection.html',
  styleUrl: './seat-selection.scss',
})
export default class SeatSelection implements OnInit {
  @Input({ required: true })
  seance!: ISeance;

  @Input()
  initialPlaceIds: number[] = [];

  readonly places = signal<PlaceDisponibilite[]>([]);
  readonly selectedPlaceIds = signal<number[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  readonly activeModal = inject(NgbActiveModal);

  private readonly http = inject(HttpClient);

  ngOnInit(): void {
    this.http.get<PlaceDisponibilite[]>(`/api/seances/${this.seance.id}/places`).subscribe({
      next: places => {
        this.places.set(places);

        const availableIds = new Set(places.filter(place => place.disponible).map(place => place.id));

        this.selectedPlaceIds.set(this.initialPlaceIds.filter(id => availableIds.has(id)));

        this.isLoading.set(false);
      },
      error: err => {
        console.error('Erreur lors du chargement des places :', err);
        this.errorMessage.set('Impossible de charger les places.');
        this.isLoading.set(false);
      },
    });
  }

  getRows(): { rangee: string; places: PlaceDisponibilite[] }[] {
    const rows = new Map<string, PlaceDisponibilite[]>();

    for (const place of this.places()) {
      const row = rows.get(place.rangee) ?? [];
      row.push(place);
      rows.set(place.rangee, row);
    }

    return Array.from(rows.entries()).map(([rangee, places]) => ({
      rangee,
      places: places.sort((a, b) => a.numero - b.numero),
    }));
  }

  togglePlace(place: PlaceDisponibilite): void {
    if (!place.disponible) {
      return;
    }

    const selected = this.selectedPlaceIds();

    this.selectedPlaceIds.set(selected.includes(place.id) ? selected.filter(id => id !== place.id) : [...selected, place.id]);
  }

  isSelected(placeId: number): boolean {
    return this.selectedPlaceIds().includes(placeId);
  }

  getSelectedLabels(): string[] {
    const selected = new Set(this.selectedPlaceIds());

    return this.places()
      .filter(place => selected.has(place.id))
      .map(place => `${place.rangee}${place.numero}`);
  }

  confirm(): void {
    if (this.isLoading() || this.errorMessage() || this.selectedPlaceIds().length === 0) {
      return;
    }

    this.activeModal.close({
      placeIds: this.selectedPlaceIds(),
      placeLabels: this.getSelectedLabels(),
    } satisfies SeatSelectionResult);
  }

  cancel(): void {
    this.activeModal.dismiss();
  }
}
