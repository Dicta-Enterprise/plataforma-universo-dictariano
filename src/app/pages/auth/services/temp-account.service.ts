import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ITempAccount {
  id?: string | number;
  sub?: string | number;
  tempToken?: string;
  expiresAt?: string | number;
  [key: string]: unknown;
}

const TEMP_ACCOUNT_STORAGE_KEY = 'temp_checkout_account';

@Injectable({
  providedIn: 'root',
})
export class TempAccountService {
  private tempAccountSubject = new BehaviorSubject<ITempAccount | null>(
    this.readStoredAccount(),
  );

  public tempAccount$: Observable<ITempAccount | null> =
    this.tempAccountSubject.asObservable();

  public hasTempAccount$: Observable<boolean> = this.tempAccount$.pipe(
    map((account) => !!account),
  );

  setTempAccount(account: ITempAccount | null): void {
    if (!account) {
      this.clearTempAccount();
      return;
    }

    if (this.isExpired(account)) {
      this.clearTempAccount();
      return;
    }

    sessionStorage.setItem(TEMP_ACCOUNT_STORAGE_KEY, JSON.stringify(account));
    this.tempAccountSubject.next(account);
  }

  getTempAccount(): ITempAccount | null {
    const current = this.tempAccountSubject.value;
    if (current) {
      if (this.isExpired(current)) {
        this.clearTempAccount();
        return null;
      }
      return current;
    }

    const stored = this.readStoredAccount();
    if (stored) {
      this.tempAccountSubject.next(stored);
    }
    return stored;
  }

  getTempAccountId(): string | null {
    const account = this.getTempAccount();
    const rawId = account?.id ?? account?.sub ?? null;
    return rawId !== null && rawId !== undefined ? String(rawId) : null;
  }

  clearTempAccount(): void {
    sessionStorage.removeItem(TEMP_ACCOUNT_STORAGE_KEY);
    this.tempAccountSubject.next(null);
  }

  private isExpired(account: ITempAccount): boolean {
    if (!account.expiresAt) {
      return false;
    }

    const expirationMs =
      typeof account.expiresAt === 'number'
        ? account.expiresAt
        : Date.parse(account.expiresAt);

    if (Number.isNaN(expirationMs)) {
      return false;
    }

    return Date.now() >= expirationMs;
  }

  private readStoredAccount(): ITempAccount | null {
    try {
      const raw = sessionStorage.getItem(TEMP_ACCOUNT_STORAGE_KEY);
      if (!raw) {
        return null;
      }

      const parsed = JSON.parse(raw) as ITempAccount;
      if (this.isExpired(parsed)) {
        sessionStorage.removeItem(TEMP_ACCOUNT_STORAGE_KEY);
        return null;
      }

      return parsed;
    } catch {
      return null;
    }
  }

  get isTempAccountActive(): boolean {
    const account = this.getTempAccount();
    return Boolean(account && account['verified'] === true);
  }

  get tempAccountId(): string | null {
    return this.getTempAccountId();
  }
}
