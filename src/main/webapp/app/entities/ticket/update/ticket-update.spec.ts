import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpResponse } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { Subject, from, of } from 'rxjs';

import { IPlace } from 'app/entities/place/place.model';
import { PlaceService } from 'app/entities/place/service/place.service';
import { IReservation } from 'app/entities/reservation/reservation.model';
import { ReservationService } from 'app/entities/reservation/service/reservation.service';
import { ISeance } from 'app/entities/seance/seance.model';
import { SeanceService } from 'app/entities/seance/service/seance.service';
import { TicketService } from '../service/ticket.service';
import { ITicket } from '../ticket.model';

import { TicketFormService } from './ticket-form.service';
import { TicketUpdate } from './ticket-update';

describe('Ticket Management Update Component', () => {
  let comp: TicketUpdate;
  let fixture: ComponentFixture<TicketUpdate>;
  let activatedRoute: ActivatedRoute;
  let ticketFormService: TicketFormService;
  let ticketService: TicketService;
  let reservationService: ReservationService;
  let seanceService: SeanceService;
  let placeService: PlaceService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            params: from([{}]),
          },
        },
      ],
    });

    fixture = TestBed.createComponent(TicketUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    ticketFormService = TestBed.inject(TicketFormService);
    ticketService = TestBed.inject(TicketService);
    reservationService = TestBed.inject(ReservationService);
    seanceService = TestBed.inject(SeanceService);
    placeService = TestBed.inject(PlaceService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should call Reservation query and add missing value', () => {
      const ticket: ITicket = { id: 23717 };
      const reservation: IReservation = { id: 27139 };
      ticket.reservation = reservation;

      const reservationCollection: IReservation[] = [{ id: 27139 }];
      vi.spyOn(reservationService, 'query').mockReturnValue(of(new HttpResponse({ body: reservationCollection })));
      const additionalReservations = [reservation];
      const expectedCollection: IReservation[] = [...additionalReservations, ...reservationCollection];
      vi.spyOn(reservationService, 'addReservationToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ ticket });
      comp.ngOnInit();

      expect(reservationService.query).toHaveBeenCalled();
      expect(reservationService.addReservationToCollectionIfMissing).toHaveBeenCalledWith(
        reservationCollection,
        ...additionalReservations.map(i => expect.objectContaining(i) as typeof i),
      );
      expect(comp.reservationsSharedCollection()).toEqual(expectedCollection);
    });

    it('should call Seance query and add missing value', () => {
      const ticket: ITicket = { id: 23717 };
      const seance: ISeance = { id: 2177 };
      ticket.seance = seance;

      const seanceCollection: ISeance[] = [{ id: 2177 }];
      vi.spyOn(seanceService, 'query').mockReturnValue(of(new HttpResponse({ body: seanceCollection })));
      const additionalSeances = [seance];
      const expectedCollection: ISeance[] = [...additionalSeances, ...seanceCollection];
      vi.spyOn(seanceService, 'addSeanceToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ ticket });
      comp.ngOnInit();

      expect(seanceService.query).toHaveBeenCalled();
      expect(seanceService.addSeanceToCollectionIfMissing).toHaveBeenCalledWith(
        seanceCollection,
        ...additionalSeances.map(i => expect.objectContaining(i) as typeof i),
      );
      expect(comp.seancesSharedCollection()).toEqual(expectedCollection);
    });

    it('should call Place query and add missing value', () => {
      const ticket: ITicket = { id: 23717 };
      const place: IPlace = { id: 20746 };
      ticket.place = place;

      const placeCollection: IPlace[] = [{ id: 20746 }];
      vi.spyOn(placeService, 'query').mockReturnValue(of(new HttpResponse({ body: placeCollection })));
      const additionalPlaces = [place];
      const expectedCollection: IPlace[] = [...additionalPlaces, ...placeCollection];
      vi.spyOn(placeService, 'addPlaceToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ ticket });
      comp.ngOnInit();

      expect(placeService.query).toHaveBeenCalled();
      expect(placeService.addPlaceToCollectionIfMissing).toHaveBeenCalledWith(
        placeCollection,
        ...additionalPlaces.map(i => expect.objectContaining(i) as typeof i),
      );
      expect(comp.placesSharedCollection()).toEqual(expectedCollection);
    });

    it('should update editForm', () => {
      const ticket: ITicket = { id: 23717 };
      const reservation: IReservation = { id: 27139 };
      ticket.reservation = reservation;
      const seance: ISeance = { id: 2177 };
      ticket.seance = seance;
      const place: IPlace = { id: 20746 };
      ticket.place = place;

      activatedRoute.data = of({ ticket });
      comp.ngOnInit();

      expect(comp.reservationsSharedCollection()).toContainEqual(reservation);
      expect(comp.seancesSharedCollection()).toContainEqual(seance);
      expect(comp.placesSharedCollection()).toContainEqual(place);
      expect(comp.ticket).toEqual(ticket);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<ITicket>();
      const ticket = { id: 29380 };
      vi.spyOn(ticketFormService, 'getTicket').mockReturnValue(ticket);
      vi.spyOn(ticketService, 'update').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ ticket });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(ticket);
      saveSubject.complete();

      // THEN
      expect(ticketFormService.getTicket).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(ticketService.update).toHaveBeenCalledWith(expect.objectContaining(ticket));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<ITicket>();
      const ticket = { id: 29380 };
      vi.spyOn(ticketFormService, 'getTicket').mockReturnValue({ id: null });
      vi.spyOn(ticketService, 'create').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ ticket: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(ticket);
      saveSubject.complete();

      // THEN
      expect(ticketFormService.getTicket).toHaveBeenCalled();
      expect(ticketService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<ITicket>();
      const ticket = { id: 29380 };
      vi.spyOn(ticketService, 'update').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ ticket });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(ticketService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });

  describe('Compare relationships', () => {
    describe('compareReservation', () => {
      it('should forward to reservationService', () => {
        const entity = { id: 27139 };
        const entity2 = { id: 21991 };
        vi.spyOn(reservationService, 'compareReservation');
        comp.compareReservation(entity, entity2);
        expect(reservationService.compareReservation).toHaveBeenCalledWith(entity, entity2);
      });
    });

    describe('compareSeance', () => {
      it('should forward to seanceService', () => {
        const entity = { id: 2177 };
        const entity2 = { id: 2951 };
        vi.spyOn(seanceService, 'compareSeance');
        comp.compareSeance(entity, entity2);
        expect(seanceService.compareSeance).toHaveBeenCalledWith(entity, entity2);
      });
    });

    describe('comparePlace', () => {
      it('should forward to placeService', () => {
        const entity = { id: 20746 };
        const entity2 = { id: 28041 };
        vi.spyOn(placeService, 'comparePlace');
        comp.comparePlace(entity, entity2);
        expect(placeService.comparePlace).toHaveBeenCalledWith(entity, entity2);
      });
    });
  });
});
