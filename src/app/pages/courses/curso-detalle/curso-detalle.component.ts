import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { take } from 'rxjs/operators';
import { CartService } from 'src/app/core/services/cart/cart.service';
import { Cursos, ModuloCurso } from 'src/app/core/class/models/cursos/Cursos.class';
import { CursosService } from 'src/app/core/services/models/cursos/cursos.service';
import { CursoFacade } from 'src/app/shared/patterns/facade/models/curso-facade';
import { CategoriaFacade } from 'src/app/shared/patterns/facade/models/categoria-facade';

@Component({
  selector: 'app-curso-detalle',
  templateUrl: './curso-detalle.component.html',
})
export class CursoDetalleComponent implements OnInit {
  curso: Cursos | undefined;
  agregado = false;
  // Módulo que se está mostrando en el reproductor -- arranca en el primero que tenga video.
  moduloSeleccionado: ModuloCurso | null = null;
  // Link firmado de Bunny (vence en 1h) -- se pide al backend en cada cambio de módulo, nunca se
  // arma acá con el bunnyVideoId/bunnyLibraryId a mano (eso era lo que dejaba verlo gratis para
  // siempre con solo copiar el id/link). Ver BunnyTokenService / cursos.controller.ts en back-nest.
  videoEmbedUrl: SafeResourceUrl | null = null;
  cargandoVideo = false;
  errorVideo = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly cart: CartService,
    private readonly cursoFacade: CursoFacade,
    private readonly categoriaFacade: CategoriaFacade,
    private readonly cursosService: CursosService,
    private readonly sanitizer: DomSanitizer,
  ) {}

  ngOnInit(): void {
    this.cursoFacade.listarCursos();
    this.categoriaFacade.listarCategorias();

    this.cursoFacade.cursos$.subscribe((listaCursos) => {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
        this.curso = listaCursos.find((c) => c.id.toString() === id);
        const primerModuloConVideo = (this.curso?.modulos ?? []).find((m) => m.bunnyVideoId) ?? null;
        if (primerModuloConVideo) this.seleccionarModulo(primerModuloConVideo);
      }
    });
  }

  get categoriaNombre(): string {
    return this.categoriaFacade.categorias$.value.find((c) => c.id === this.curso?.categoriaId)?.nombre ?? '';
  }

  seleccionarModulo(modulo: ModuloCurso): void {
    if (!modulo.bunnyVideoId || !this.curso) return;
    this.moduloSeleccionado = modulo;
    this.videoEmbedUrl = null;
    this.errorVideo = '';
    this.cargandoVideo = true;

    this.cursosService
      .obtenerVideoTokenService$(this.curso.id.toString(), modulo.id)
      .pipe(take(1))
      .subscribe({
        next: ({ url }) => {
          this.cargandoVideo = false;
          this.videoEmbedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
        },
        error: (error) => {
          this.cargandoVideo = false;
          this.errorVideo = error?.error?.message ?? 'No se pudo cargar el video.';
        },
      });
  }

  agregarAlCarrito(): void {
    if (!this.curso) return;
    this.cart.addToCart(this.curso);
    this.agregado = true;
  }

  comprarAhora(): void {
    this.router.navigate(['/cart']);
  }
}
