import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';

import { ReservationService } from 'app/entities/reservation/service/reservation.service';
import { IReservation } from 'app/entities/reservation/reservation.model';

import ReservationHistory from './reservation-history';

describe('ReservationHistory', () => {
  let component: ReservationHistory;
  let fixture: ComponentFixture<ReservationHistory>;
  let reservations$: Subject<IReservation[]>;

  beforeEach(async () => {
    reservations$ = new Subject<IReservation[]>();
    await TestBed.configureTestingModule({
      imports: [ReservationHistory],
      providers: [{ provide: ReservationService, useValue: { findByCurrentUser: () => reservations$ } }],
    }).compileComponents();

    fixture = TestBed.createComponent(ReservationHistory);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the loading message until reservations are loaded', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Chargement des réservations...');

    reservations$.next([]);
    reservations$.complete();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('Chargement des réservations...');
  });

  it('should display an error message when reservations fail to load', () => {
    fixture.detectChanges();

    reservations$.error(new Error('Request failed'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Impossible de charger les réservations.');
    expect(fixture.nativeElement.textContent).not.toContain('Aucune réservation trouvée.');
  });
});
