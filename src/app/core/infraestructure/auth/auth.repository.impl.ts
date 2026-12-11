import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from 'environments/environment';

import { AuthRepository } from '../../repositories/auth/auth.repository';
import { AuthCredentials } from '../../class/auth/auth-credentials.class';
import { Register } from '../../class/auth/register.class';
import { Login } from '../../class/auth/login.class';
import { LoginResponse } from '../../class/auth/login.response.class';
import { IGeneric } from '../../interfaces/genericas/IGeneric.interface';

@Injectable({
  providedIn: 'root',
})
export class AuthRepositoryImpl implements AuthRepository {
  private base_url = environment.URL_BACKEND_AUTH;

  constructor(private httpClient: HttpClient) {}

  login(credentials: AuthCredentials): Observable<LoginResponse> {
    const url = `${this.base_url}auth/login`;
    const body =
      credentials instanceof Login
        ? Login.toJson(credentials)
        : {
          email: credentials.email,
          password: credentials.password,
          isTemp: Boolean((credentials as Partial<Login>).isTemp),
        };

    return this.httpClient.post<LoginResponse>(url, body).pipe(
      map((response) => {
        return LoginResponse.fromJson(response);
      }),
    );
  }

  register(credentials: AuthCredentials): Observable<Register> {
    const url = `${this.base_url}auth/register`;

    const body = Register.toJson(credentials as Register);

    return this.httpClient.post<IGeneric<Register>>(url, body).pipe(
      map((response) => {
        return Register.fromJson(response.data);
      }),
    );
  }
}
