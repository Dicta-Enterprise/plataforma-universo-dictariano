import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { switchMap, tap, catchError } from 'rxjs/operators';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ICarritoResponse,
  ICursoCarritoPayload,
} from '../../interfaces/cart/ICart.interface';
import { CartStorageService } from './cart-storage.service';
import { CartApiService } from './cart-api.service';
import { TempAccountService } from 'src/app/pages/auth/services/temp-account.service';
import { Cursos } from '../../class/models';

@Injectable({ providedIn: 'root' })
export class CartService {
  private itemsSubject = new BehaviorSubject<Cursos[]>(this.loadInitialItems());
  private showPopupSubject = new BehaviorSubject<boolean>(false);

  private carritoId: number | null = null;
  private isLoggedIn = false;
  private currentUserId: number | null = null;

  items$ = this.itemsSubject.asObservable();
  showPopup$ = this.showPopupSubject.asObservable();

  constructor(
    private storage: CartStorageService,
    private api: CartApiService,
    private tempAccountService: TempAccountService,
  ) {}

  get items(): Cursos[] {
    return this.itemsSubject.value;
  }

  getCarritoId(): number | null {
    return this.carritoId;
  }

  getTotal(): number {
    return this.items.reduce((acc, curr) => acc + (curr.precio || 0), 0);
  }

  getCheckoutReferenceId(): string | null {
    if (this.currentUserId !== null) {
      return String(this.currentUserId);
    }
    return this.tempAccountService.getTempAccountId();
  }

  setUserSession(isLogged: boolean, userId: number | null): void {
    this.isLoggedIn = isLogged;
    this.currentUserId = userId;

    if (!isLogged) {
      this.carritoId = null;
    }
  }

  saveCarritoId(carritoId: number): void {
    this.carritoId = carritoId;
  }

  addToCart(curso: Cursos, showPopup = true): void {
    if (this.items.find((c) => c.id === curso.id)) {
      this.showPopupSubject.next(showPopup);
      return;
    }
    this.updateItems([...this.items, curso]);
    this.showPopupSubject.next(showPopup);
  }

  removeFromCart(cursoId: number): void {
    this.updateItems(this.items.filter((c) => c.id !== cursoId));
  }

  clearCart(): void {
    this.itemsSubject.next([]);
    this.storage.clearItems();
    this.carritoId = null;
  }

  closePopup(): void {
    this.showPopupSubject.next(false);
  }

  private buildPayload(curso: Cursos): ICursoCarritoPayload {
    return {
      idcurso: String(curso.id),
      nombrecurso: curso.nombre,
    };
  }

  syncAfterLogin(
    userId: number,
    cursosResolver: (ids: string[]) => Observable<Cursos[]>,
  ): Observable<ICarritoResponse | null> {
    const localItems = this.storage.getItems();
    const localCursos: ICursoCarritoPayload[] = localItems.map((c) =>
      this.buildPayload(c),
    );

    return this.api.getCarritoByUsuarioId(userId).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 404) return of(null);
        throw err;
      }),
      switchMap((backendCart) => {
        if (backendCart?.id) {
          this.saveCarritoId(backendCart.id);

          const backendIds = new Set(backendCart.cursos.map((c) => c.idcurso));
          const nuevos = localCursos.filter((c) => !backendIds.has(c.idcurso));

          const mergedIds = [
            ...backendCart.cursos.map((c) => c.idcurso),
            ...nuevos.map((c) => c.idcurso),
          ];

          if (nuevos.length > 0) {
            return this.api
              .patchCarrito(backendCart.id, nuevos, [])
              .pipe(switchMap(() => cursosResolver(mergedIds)));
          }

          return cursosResolver(backendCart.cursos.map((c) => c.idcurso));
        }

        if (localCursos.length === 0) return of([]);
        return this.api.crearCarrito(userId, localCursos).pipe(
          tap((res) => {
            if (res?.id) this.saveCarritoId(res.id);
          }),
          switchMap(() => cursosResolver(localItems.map((c) => String(c.id)))),
        );
      }),
      tap((cursos) => {
        if (Array.isArray(cursos) && cursos.length >= 0) {
          this.itemsSubject.next(cursos as Cursos[]);
          this.storage.saveItems(cursos as Cursos[]);
        }
      }),
      switchMap(() => of(null)),
    );
  }

  private loadInitialItems(): Cursos[] {
    if (this.storage.isExpired()) {
      this.storage.clearItems();
      return [];
    }
    return this.storage.getItems();
  }

  private updateItems(items: Cursos[]): void {
    const previous = this.items;
    this.itemsSubject.next(items);
    this.storage.saveItems(items);

    if (this.isLoggedIn && !this.carritoId && this.currentUserId) {
      const cursos = items.map((c) => this.buildPayload(c));

      this.api.crearCarrito(this.currentUserId, cursos).subscribe({
        next: (res) => {
          if (res?.id) {
            this.saveCarritoId(res.id);
          }
        },
        error: () => {
          this.itemsSubject.next(previous);
          this.storage.saveItems(previous);
        },
      });
      return;
    }

    if (this.isLoggedIn && this.carritoId) {
      const prevIds = new Set(previous.map((c) => String(c.id)));
      const currIds = new Set(items.map((c) => String(c.id)));

      const added = items
        .filter((c) => !prevIds.has(String(c.id)))
        .map((c) => this.buildPayload(c));
      const removed = previous
        .filter((c) => !currIds.has(String(c.id)))
        .map((c) => String(c.id));

      this.api.patchCarrito(this.carritoId, added, removed).subscribe({
        error: () => {
          this.itemsSubject.next(previous);
          this.storage.saveItems(previous);
        },
      });
    }
  }
}
