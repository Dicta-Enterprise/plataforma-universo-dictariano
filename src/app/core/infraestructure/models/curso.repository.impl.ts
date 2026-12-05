import { map, Observable } from 'rxjs';
import { Cursos } from '../../class/models';
import { CursoRepository, VideoTokenReproduccion } from '../../repositories/models/curso.repository';
import { Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { HttpClient } from '@angular/common/http';
import {
  IGeneric,
  IGenericArrays,
} from '../../interfaces/genericas/IGeneric.interface';

@Injectable({
  providedIn: 'root',
})
export class CursoRepositoryImpl implements CursoRepository {
  private base_url = environment.URL_BACKEND;

  constructor(private httpClient: HttpClient) {}

  listarCursosService$(): Observable<Cursos[]> {
    // "publico" (no "cursos" a secas, que usa el admin): aqui back-nest quita el video de los
    // modulos pagos que el visitante no compro -- ver cursos.controller.ts/aplicarCandado.
    const url = `${this.base_url}cursos/publico`;
    return this.httpClient.get<IGenericArrays<Cursos>>(url).pipe(
      map((response: IGenericArrays<Cursos>) => {
        // No listar cursos deshabilitados desde el admin (estado === false).
        return response.data._value
          .filter((curso) => (curso as unknown as { estado?: unknown }).estado !== false)
          .map((curso) => {
            return Cursos.fromJson(curso);
          });
      }),
    );
  }

  obtenerCursoService$(galaxiaId: string): Observable<Cursos> {
    const url = `${this.base_url}cursos/${galaxiaId}`;

    return this.httpClient.get<IGeneric<Cursos>>(url).pipe(
      map((response) => {
        return Cursos.fromJson(response.data);
      }),
    );
  }

  crearCursoService$(curso: Cursos): Observable<Cursos> {
    const url = `${this.base_url}cursos`;
    return this.httpClient.post<IGeneric<Cursos>>(url, curso).pipe(
      map((response) => {
        return Cursos.fromJson(response.data);
      }),
    );
  }

  editarCursoService$(curso: Cursos): Observable<Cursos> {
    const url = `${this.base_url}cursos/${curso.id}`;

    return this.httpClient.patch<IGeneric<Cursos>>(url, curso).pipe(
      map((response) => {
        return Cursos.fromJson(response.data);
      }),
    );
  }

  eliminarCursoService$(cursoId: string): Observable<Cursos> {
    return this.httpClient
      .delete<IGeneric<Cursos>>(`${this.base_url}cursos/${cursoId}`)
      .pipe(
        map((response) => {
          return Cursos.fromJson(response.data);
        }),
      );
  }

  // Link firmado de Bunny Stream (Token Authentication) para reproducir el video de un modulo --
  // sin esto, alcanzaba con el bunnyVideoId/bunnyLibraryId (ni siquiera secretos) para ver el
  // video gratis fuera del sitio. Ver cursos.controller.ts/obtenerVideoToken en back-nest.
  obtenerVideoTokenService$(cursoId: string, moduloId: string): Observable<VideoTokenReproduccion> {
    const url = `${this.base_url}cursos/publico/${cursoId}/modulos/${moduloId}/video-token`;
    return this.httpClient.get<IGeneric<VideoTokenReproduccion>>(url).pipe(
      map((response) => response.data as unknown as VideoTokenReproduccion),
    );
  }
}
