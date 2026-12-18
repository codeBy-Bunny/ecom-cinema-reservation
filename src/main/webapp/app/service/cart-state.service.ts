import { Injectable, signal } from '@angular/core';

export interface CartItem {
  seanceId: number;
  filmTitle: string;
  date: string | null;
  creneau: string | null;
  price: number;

  // Places choisies pour cette séance
  placeIds: number[];
  placeLabels: string[];
}

@Injectable({
  providedIn: 'root',
})
export class CartStateService {
  readonly items = signal<CartItem[]>([]);

  addToCart(item: CartItem): void {
    this.items.update(items => {
      const existingIndex = items.findIndex(existing => existing.seanceId === item.seanceId);

      // Si cette séance est déjà dans le panier,
      // on met simplement à jour les places choisies.
      if (existingIndex !== -1) {
        return items.map((existing, index) => (index === existingIndex ? item : existing));
      }

      return [...items, item];
    });
  }

  isInCart(seanceId: number): boolean {
    return this.items().some(item => item.seanceId === seanceId);
  }

  removeFromCart(seanceId: number): void {
    this.items.update(items => items.filter(item => item.seanceId !== seanceId));
  }

  clear(): void {
    this.items.set([]);
  }

  getTotal(): number {
    return this.items().reduce((total, item) => total + item.price * item.placeIds.length, 0);
  }

  getTicketCount(): number {
    return this.items().reduce((total, item) => total + item.placeIds.length, 0);
  }
}
