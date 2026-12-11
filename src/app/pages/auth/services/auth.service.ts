import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthApiService } from './auth-api.service';
import { TempAccountService } from './temp-account.service';
import { CartService } from 'src/app/core/services/cart/cart.service';
import { CartStorageService } from 'src/app/core/services/cart/cart-storage.service';
import { CursosService } from 'src/app/core/services/models/cursos/cursos.service';
import { IJwtPayload } from 'src/app/core/interfaces/auth/IAuth.interface';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private userSubject = new BehaviorSubject<IJwtPayload | null>(null);
  public user$ = this.userSubject.asObservable();

  public isLoggedIn$ = this.user$.pipe(
    map((user) => !!user && !this.esUsuarioTemporal(user)),
  );

  private userImgSubject = new BehaviorSubject<string>(
    'https://randomuser.me/api/portraits/men/11.jpg',
  );
  public userImg$ = this.userImgSubject.asObservable();

  private sessionCheckedSubject = new BehaviorSubject<boolean>(false);
  public sessionChecked$ = this.sessionCheckedSubject.asObservable();

  constructor(
    private router: Router,
    private authApiService: AuthApiService,
    private tempAccountService: TempAccountService,
    private cartService: CartService,
    private cartStorage: CartStorageService,
    private cursosService: CursosService,
  ) {}

  private esUsuarioTemporal(user: IJwtPayload | null): boolean {
    return Boolean(user?.isTemp) || this.tempAccountService.isTempAccountActive;
  }

  updateUserImg(url: string): void {
    this.userImgSubject.next(url);
  }

  checkSession(): Promise<void> {
    return new Promise((resolve) => {
      this.authApiService.profile().subscribe({
        next: (user: IJwtPayload) => {
          this.userSubject.next(user);

          if (this.esUsuarioTemporal(user)) {
            this.sessionCheckedSubject.next(true);
            resolve();
            return;
          }

          this.tempAccountService.clearTempAccount();
          const rawId = user?.id ?? user?.sub;
          const userId =
            rawId !== undefined && rawId !== null ? Number(rawId) : NaN;

          this.cartService.setUserSession(true, isNaN(userId) ? null : userId);
          this.cartStorage.clearExpiration();
          this.sessionCheckedSubject.next(true);
          resolve();
        },
        error: () => {
          this.userSubject.next(null);
          this.cartService.setUserSession(false, null);
          this.cartStorage.restoreExpiration();
          this.sessionCheckedSubject.next(true);
          resolve();
        },
      });
    });
  }

  getUserId(): string | null {
    const currentUser = this.userSubject.value;
    const userId = currentUser?.id ?? currentUser?.sub ?? null;
    return userId !== null ? String(userId) : null;
  }

  login(redirigir = true): void {
    this.authApiService
      .profile()
      .pipe(
        filter((user): user is IJwtPayload => !!user),
        take(1),
      )
      .subscribe({
        next: (user: IJwtPayload) => {
          this.userSubject.next(user);

          if (this.esUsuarioTemporal(user)) {
            this.sessionCheckedSubject.next(true);
            if (redirigir) {
              this.navigateAfterLogin();
            }
            return;
          }

          this.tempAccountService.clearTempAccount();
          this.sessionCheckedSubject.next(true);

          const rawId = user?.id ?? user?.sub;
          const userId =
            rawId !== undefined && rawId !== null ? Number(rawId) : NaN;

          this.cartService.setUserSession(true, isNaN(userId) ? null : userId);

          const cursosResolver = (ids: string[]) =>
            this.cursosService
              .listarCursosService$()
              .pipe(
                map((todos) => todos.filter((c) => ids.includes(String(c.id)))),
              );

          if (!isNaN(userId)) {
            this.cartService
              .syncAfterLogin(userId, cursosResolver)
              .pipe(take(1))
              .subscribe({
                complete: () => {
                  this.cartStorage.clearExpiration();
                  if (redirigir) {
                    this.navigateAfterLogin();
                  }
                },
                error: () => {
                  if (redirigir) {
                    this.navigateAfterLogin();
                  }
                },
              });
          } else if (redirigir) {
            this.navigateAfterLogin();
          }
        },
      });
  }

  private navigateAfterLogin(): void {
    const returnUrl = sessionStorage.getItem('returnUrl');

    if (returnUrl) {
      sessionStorage.removeItem('returnUrl');
      this.router.navigateByUrl(returnUrl);
    } else {
      this.router.navigate(['/']);
    }
  }

  logout(): void {
    this.userSubject.next(null);
    this.tempAccountService.clearTempAccount();
    this.sessionCheckedSubject.next(true);
    this.cartService.setUserSession(false, null);
    this.cartStorage.restoreExpiration();

    this.authApiService.logout().subscribe();

    this.router.navigate(['/auth/login']);
  }

  isLoggedIn(): boolean {
    return (
      !!this.userSubject.value &&
      !this.esUsuarioTemporal(this.userSubject.value)
    );
  }

  getUserImg(): string {
    return this.userImgSubject.getValue();
  }

  get hasTempAccount(): boolean {
    return this.esUsuarioTemporal(this.userSubject.value);
  }
}
