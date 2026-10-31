import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CartService } from 'src/app/core/services/cart/cart.service';
import { Cursos } from 'src/app/core/class/models/cursos/Cursos.class';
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

  agregarAlCarrito(): void {
    if (!this.curso) return;
    this.cart.addToCart(this.curso);
    this.agregado = true;
  }

  comprarAhora(): void {
    this.router.navigate(['/cart']);
  }
}
