import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { take } from 'rxjs/operators';
import {
  Cursos,
  ModuloCurso,
} from 'src/app/core/class/models/cursos/Cursos.class';
import { CursoFacade } from 'src/app/shared/patterns/facade/models/curso-facade';
import { CursosService } from 'src/app/core/services/models/cursos/cursos.service';
import { CartService } from 'src/app/core/services/cart/cart.service';

@Component({
  selector: 'app-curso-short',
  templateUrl: './curso-short.component.html',
})
export class CursoShortComponent implements OnInit {
  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly location: Location,
    private readonly cursoFacade: CursoFacade,
    private readonly cursosService: CursosService,
    private readonly cart: CartService,
    private readonly sanitizer: DomSanitizer,
  ) {}

  courseData: Cursos | undefined;
  moduloActual: ModuloCurso | null = null;

  // Link firmado de Bunny (vence en 1h) -- se pide al backend en cada cambio de módulo, nunca se
  // arma acá con el bunnyVideoId/bunnyLibraryId a mano. Ver cursos.controller.ts en back-nest.
  videoEmbedUrl: SafeResourceUrl | null = null;
  cargandoVideo = false;
  errorVideo = '';

  showLockedModal = false;
  mostrarBeneficios = false;

  ngOnInit(): void {
    this.cursoFacade.listarCursos();

    this.cursoFacade.cursos$.subscribe((listaCursos) => {
      const id = this.route.snapshot.paramMap.get('id');
      if (id && listaCursos.length > 0) {
        this.courseData = listaCursos.find((c) => c.id.toString() === id);
        if (this.courseData && !this.moduloActual) {
          const moduloIdDesdeUrl =
            this.route.snapshot.queryParamMap.get('modulo');
          const modulos = this.courseData.modulos ?? [];
          const preseleccionado = moduloIdDesdeUrl
            ? modulos.find((m) => m.id === moduloIdDesdeUrl && m.bunnyVideoId)
            : undefined;
          const primero =
            preseleccionado ?? modulos.find((m) => m.bunnyVideoId);
          if (primero) this.selectLesson(primero);
        }
      }
    });
  }

  get modulos(): ModuloCurso[] {
    return this.courseData?.modulos ?? [];
  }

  // Por defecto el curso se trata como "no comprado" (manda a Comprar curso) -- incluyendo los
  // que todavia no tienen modulos cargados (la mayoria de los 210 cursos reales, hoy). Solo se
  // considera comprado si hay evidencia real: al menos un modulo pago que SI trae bunnyVideoId,
  // es decir que aplicarCandado() lo dejo pasar porque esa cuenta si lo compro (ver
  // cursos.controller.ts). Un curso con modulos pero todos gratis tampoco necesita compra.
  get cursoBloqueado(): boolean {
    if (this.modulos.length === 0) return true;
    const modulosPagos = this.modulos.filter((m) => !m.esGratis);
    if (modulosPagos.length === 0) return false;
    return !modulosPagos.some((m) => m.bunnyVideoId);
  }

  goBack(): void {
    this.location.back();
  }

  selectLesson(modulo: ModuloCurso): void {
    if (!this.courseData) return;

    if (!modulo.bunnyVideoId) {
      // Pago y bloqueado -> directo a comprar, no tiene sentido mostrarle un modal generico.
      // Gratis sin video -> es un hueco de contenido (modulo real que aun no se cargo), ahi si
      // aplica avisarle que todavia no esta disponible.
      if (!modulo.esGratis) {
        this.comprarCurso();
      } else {
        this.showLockedModal = true;
      }
      return;
    }

    this.moduloActual = modulo;
    this.videoEmbedUrl = null;
    this.errorVideo = '';
    this.cargandoVideo = true;

    this.cursosService
      .obtenerVideoTokenService$(this.courseData.id.toString(), modulo.id)
      .pipe(take(1))
      .subscribe({
        next: ({ url }) => {
          this.cargandoVideo = false;
          this.videoEmbedUrl =
            this.sanitizer.bypassSecurityTrustResourceUrl(url);
        },
        error: (error) => {
          this.cargandoVideo = false;
          this.errorVideo =
            error?.error?.message ?? 'No se pudo cargar el video.';
        },
      });
  }

  closeLockedModal(): void {
    this.showLockedModal = false;
  }

  nextLesson(): void {
    if (!this.moduloActual || this.modulos.length === 0) return;
    const indiceActual = this.modulos.findIndex(
      (m) => m.id === this.moduloActual?.id,
    );
    if (indiceActual !== -1 && indiceActual < this.modulos.length - 1) {
      this.selectLesson(this.modulos[indiceActual + 1]);
    }
  }

  toggleBeneficios(): void {
    this.mostrarBeneficios = !this.mostrarBeneficios;
  }

  comprarCurso(): void {
    if (!this.courseData) return;
    this.cart.addToCart(this.courseData);
    this.showLockedModal = false;
    this.router.navigate(['/cart']);
  }
}
