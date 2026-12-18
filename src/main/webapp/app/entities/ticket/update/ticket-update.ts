import { HttpResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Observable, finalize, map } from 'rxjs';

import { IPlace } from 'app/entities/place/place.model';
import { PlaceService } from 'app/entities/place/service/place.service';
import { IReservation } from 'app/entities/reservation/reservation.model';
import { ReservationService } from 'app/entities/reservation/service/reservation.service';
import { ISeance } from 'app/entities/seance/seance.model';
import { SeanceService } from 'app/entities/seance/service/seance.service';
import { AlertError } from 'app/shared/alert';
import { TicketService } from '../service/ticket.service';
import { ITicket } from '../ticket.model';

import { TicketFormGroup, TicketFormService } from './ticket-form.service';

@Component({
  selector: 'jhi-ticket-update',
  templateUrl: './ticket-update.html',
  imports: [FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class TicketUpdate implements OnInit {
  readonly isSaving = signal(false);
  ticket: ITicket | null = null;

  reservationsSharedCollection = signal<IReservation[]>([]);
  seancesSharedCollection = signal<ISeance[]>([]);
  placesSharedCollection = signal<IPlace[]>([]);

  protected ticketService = inject(TicketService);
  protected ticketFormService = inject(TicketFormService);
  protected reservationService = inject(ReservationService);
  protected seanceService = inject(SeanceService);
  protected placeService = inject(PlaceService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: TicketFormGroup = this.ticketFormService.createTicketFormGroup();

  compareReservation = (o1: IReservation | null, o2: IReservation | null): boolean => this.reservationService.compareReservation(o1, o2);

  compareSeance = (o1: ISeance | null, o2: ISeance | null): boolean => this.seanceService.compareSeance(o1, o2);

  comparePlace = (o1: IPlace | null, o2: IPlace | null): boolean => this.placeService.comparePlace(o1, o2);

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ ticket }) => {
      this.ticket = ticket;
      if (ticket) {
        this.updateForm(ticket);
      }

      this.loadRelationshipsOptions();
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const ticket = this.ticketFormService.getTicket(this.editForm);
    if (ticket.id === null) {
      this.subscribeToSaveResponse(this.ticketService.create(ticket));
    } else {
      this.subscribeToSaveResponse(this.ticketService.update(ticket));
    }
  }

  protected subscribeToSaveResponse(result: Observable<ITicket | null>): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: () => this.onSaveSuccess(),
      error: () => this.onSaveError(),
    });
  }

  protected onSaveSuccess(): void {
    this.previousState();
  }

  protected onSaveError(): void {
    // Api for inheritance.
  }

  protected onSaveFinalize(): void {
    this.isSaving.set(false);
  }

  protected updateForm(ticket: ITicket): void {
    this.ticket = ticket;
    this.ticketFormService.resetForm(this.editForm, ticket);

    this.reservationsSharedCollection.update(reservations =>
      this.reservationService.addReservationToCollectionIfMissing<IReservation>(reservations, ticket.reservation),
    );
    this.seancesSharedCollection.update(seances => this.seanceService.addSeanceToCollectionIfMissing<ISeance>(seances, ticket.seance));
    this.placesSharedCollection.update(places => this.placeService.addPlaceToCollectionIfMissing<IPlace>(places, ticket.place));
  }

  protected loadRelationshipsOptions(): void {
    this.reservationService
      .query()
      .pipe(map((res: HttpResponse<IReservation[]>) => res.body ?? []))
      .pipe(
        map((reservations: IReservation[]) =>
          this.reservationService.addReservationToCollectionIfMissing<IReservation>(reservations, this.ticket?.reservation),
        ),
      )
      .subscribe((reservations: IReservation[]) => this.reservationsSharedCollection.set(reservations));

    this.seanceService
      .query()
      .pipe(map((res: HttpResponse<ISeance[]>) => res.body ?? []))
      .pipe(map((seances: ISeance[]) => this.seanceService.addSeanceToCollectionIfMissing<ISeance>(seances, this.ticket?.seance)))
      .subscribe((seances: ISeance[]) => this.seancesSharedCollection.set(seances));

    this.placeService
      .query()
      .pipe(map((res: HttpResponse<IPlace[]>) => res.body ?? []))
      .pipe(map((places: IPlace[]) => this.placeService.addPlaceToCollectionIfMissing<IPlace>(places, this.ticket?.place)))
      .subscribe((places: IPlace[]) => this.placesSharedCollection.set(places));
  }
}
