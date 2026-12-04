import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { map, Observable } from 'rxjs';
import { Cursos } from 'src/app/core/class/models/cursos/Cursos.class';
import {
  IGeneric,
  IGenericArrays,
} from 'src/app/core/interfaces/genericas/IGeneric.interface';

@Injectable({
  providedIn: 'root',
})
export class CursosService {
  private base_url = environment.URL_BACKEND;

  constructor(private httpClient: HttpClient) {}

  listarCursosService$(): Observable<Cursos[]> {
    const url = `${this.base_url}cursos`;
    return this.httpClient.get<IGenericArrays<Cursos>>(url).pipe(
      map((response: IGenericArrays<Cursos>) => {
        return response.data._value.map((curso) => Cursos.fromJson(curso));
      }),
    );
  }

  /** Catálogo público: oculta los cursos desactivados desde el panel (estado false) y, en los
   * modulos pagos, el video si el visitante no lo compro -- ver cursos.controller.ts/aplicarCandado. */
  listarCursosActivosService$(): Observable<Cursos[]> {
    const url = `${this.base_url}cursos/publico`;
    return this.httpClient.get<IGenericArrays<Cursos>>(url).pipe(
      map((response: IGenericArrays<Cursos>) => {
        return response.data._value
          .filter((curso) => (curso as unknown as { estado?: unknown }).estado !== false)
          .map((curso) => Cursos.fromJson(curso));
      })
    );
  }

  obtenerCursoService$(id: string): Observable<Cursos> {
    const url = `${this.base_url}cursos/${id}`;
    return this.httpClient
      .get<IGeneric<Cursos>>(url)
      .pipe(map((response) => Cursos.fromJson(response.data)));
  }

  crearCursoService$(curso: Cursos): Observable<Cursos> {
    const url = `${this.base_url}cursos`;
    return this.httpClient
      .post<IGeneric<Cursos>>(url, curso)
      .pipe(map((response) => Cursos.fromJson(response.data)));
  }

  editarCursoService$(id: string, curso: Partial<Cursos>): Observable<Cursos> {
    const url = `${this.base_url}cursos/${id}`;
    return this.httpClient
      .patch<IGeneric<Cursos>>(url, curso)
      .pipe(map((response) => Cursos.fromJson(response.data)));
  }

  eliminarCursoService$(id: string): Observable<void> {
    return this.httpClient.delete<void>(`${this.base_url}cursos/${id}`);
  }

  // Link firmado de Bunny Stream (Token Authentication) para reproducir el video de un modulo.
  // Sin esto, con solo el bunnyVideoId/bunnyLibraryId (que no son secretos) se podia ver el
  // video gratis fuera del sitio, para siempre. Ver cursos.controller.ts/obtenerVideoToken.
  obtenerVideoTokenService$(cursoId: string, moduloId: string): Observable<{ url: string; expires: number }> {
    const url = `${this.base_url}cursos/publico/${cursoId}/modulos/${moduloId}/video-token`;
    return this.httpClient
      .get<IGeneric<{ url: string; expires: number }>>(url)
      .pipe(map((response) => response.data as unknown as { url: string; expires: number }));
  }
}
