import { HttpResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Observable, finalize, map } from 'rxjs';

import { StatutReservation } from 'app/entities/enumerations/statut-reservation.model';
import { UserService } from 'app/entities/user/service/user.service';
import { IUser } from 'app/entities/user/user.model';
import { AlertError } from 'app/shared/alert';
import { IReservation } from '../reservation.model';
import { ReservationService } from '../service/reservation.service';

import { ReservationFormGroup, ReservationFormService } from './reservation-form.service';

@Component({
  selector: 'jhi-reservation-update',
  templateUrl: './reservation-update.html',
  imports: [FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class ReservationUpdate implements OnInit {
  readonly isSaving = signal(false);
  reservation: IReservation | null = null;
  statutReservationValues = Object.keys(StatutReservation);

  usersSharedCollection = signal<IUser[]>([]);

  protected reservationService = inject(ReservationService);
  protected reservationFormService = inject(ReservationFormService);
  protected userService = inject(UserService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: ReservationFormGroup = this.reservationFormService.createReservationFormGroup();

  compareUser = (o1: IUser | null, o2: IUser | null): boolean => this.userService.compareUser(o1, o2);

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ reservation }) => {
      this.reservation = reservation;
      if (reservation) {
        this.updateForm(reservation);
      }

      this.loadRelationshipsOptions();
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const reservation = this.reservationFormService.getReservation(this.editForm);
    if (reservation.id === null) {
      this.subscribeToSaveResponse(this.reservationService.create(reservation));
    } else {
      this.subscribeToSaveResponse(this.reservationService.update(reservation));
    }
  }

  protected subscribeToSaveResponse(result: Observable<IReservation | null>): void {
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

  protected updateForm(reservation: IReservation): void {
    this.reservation = reservation;
    this.reservationFormService.resetForm(this.editForm, reservation);

    this.usersSharedCollection.update(users => this.userService.addUserToCollectionIfMissing<IUser>(users, reservation.user));
  }

  protected loadRelationshipsOptions(): void {
    this.userService
      .query()
      .pipe(map((res: HttpResponse<IUser[]>) => res.body ?? []))
      .pipe(map((users: IUser[]) => this.userService.addUserToCollectionIfMissing<IUser>(users, this.reservation?.user)))
      .subscribe((users: IUser[]) => this.usersSharedCollection.set(users));
  }
}
