import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CartService } from 'src/app/core/services/cart/cart.service';
import { Cursos, ModuloCurso } from 'src/app/core/class/models/cursos/Cursos.class';
import { CursoFacade } from 'src/app/shared/patterns/facade/models/curso-facade';
import { CategoriaFacade } from 'src/app/shared/patterns/facade/models/categoria-facade';

@Component({
  selector: 'app-curso-detalle',
  templateUrl: './curso-detalle.component.html',
})
export class CursoDetalleComponent implements OnInit {
  curso: Cursos | undefined;
  agregado = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly cart: CartService,
    private readonly cursoFacade: CursoFacade,
    private readonly categoriaFacade: CategoriaFacade,
  ) {}

  ngOnInit(): void {
    this.cursoFacade.listarCursos();
    this.categoriaFacade.listarCategorias();

    this.cursoFacade.cursos$.subscribe((listaCursos) => {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
        this.curso = listaCursos.find((c) => c.id.toString() === id);
      }
    });
  }

  get categoriaNombre(): string {
    return this.categoriaFacade.categorias$.value.find((c) => c.id === this.curso?.categoriaId)?.nombre ?? '';
  }

  // Primer módulo con video real cargado en Bunny -- si no hay ninguno, el curso todavía no
  // tiene contenido reproducible (ver aplicarCandado() en cursos.controller.ts del backend).
  get primerModuloConVideo(): ModuloCurso | null {
    return (this.curso?.modulos ?? []).find((m) => m.bunnyVideoId) ?? null;
  }

  // El reproductor real (con el token firmado de Bunny, estilo "cuadritos" de Wilson) vive en
  // /courses/short -- acá solo armamos la portada y mandamos para allá con el módulo elegido.
  reproducir(modulo: ModuloCurso): void {
    if (!modulo.bunnyVideoId || !this.curso) return;
    this.router.navigate(['/courses/short', this.curso.id], {
      queryParams: { modulo: modulo.id },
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
