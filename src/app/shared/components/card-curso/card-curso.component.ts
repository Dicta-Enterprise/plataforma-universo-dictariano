import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Cursos } from 'src/app/core/class/models';
import { CartService } from 'src/app/core/services/cart/cart.service';
import { CategoriaFacade } from 'src/app/shared/patterns/facade/models/categoria-facade';
import { AuthService } from 'src/app/pages/auth/services/auth.service';

@Component({
  selector: 'app-card-curso',
  templateUrl: './card-curso.component.html',
  styleUrls: ['./card-curso.component.css'],
})
export class CardCursoComponent {
  @Input() curso!: Cursos;
  @Input() bg_color!: string;
  @Input() primary_color!: string;
  @Input() secondary_color!: string;
  cantidad_en_carrito = 0;
  isPhone = false;
  readonly iconosBeneficio = ['pi-eye', 'pi-shield', 'pi-users'];

  constructor(
    private readonly router: Router,
    private readonly cart: CartService,
    private readonly categoriaFacade: CategoriaFacade,
    public auth: AuthService,
  ) {
    this.setIsPhone();
    window.addEventListener('resize', () => {
      this.setIsPhone();
    });
  }

  public setIsPhone(): void {
    this.isPhone = innerWidth < 500;
  }

  get categoriaNombre(): string {
    return (
      this.categoriaFacade.categorias$.value.find(
        (c) => c.id === this.curso.categoriaId,
      )?.nombre ?? ''
    );
  }

  get estrellas(): boolean[] {
    const llenas = Math.round(this.curso.valoracion || 0);
    return [1, 2, 3, 4, 5].map((n) => n <= llenas);
  }

  get beneficiosVisibles() {
    return (this.curso.beneficios ?? []).filter((b) => b.titulo).slice(0, 3);
  }

  public get dynamicHoverClass(): string {
    return 'hover:shadow-[0_0_20px_' + this.primary_color + ']';
  }

  // "Ver más" y "Dale play" llevan al mismo lado ahora -- el reproductor real (cuadritos +
  // video) de /courses/short, para no pasar por la portada intermedia de /courses/detalle.
  irADetalle() {
    this.verShort(this.curso);
  }

  agregarAlCarrito(): void {
    if (!this.auth.isLoggedIn()) {
      sessionStorage.setItem('isCarrito', 'true');
      sessionStorage.setItem('pendingCursoId', String(this.curso.id));
      this.router.navigate(['/auth/register']);
      return;
    }
    this.cart.addToCart(this.curso);
  }

  verShort(curso: Cursos): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/auth/register']);
      return;
    }
    if (curso?.id) {
      this.router.navigate(['/courses/short', curso.id]);
    }
  }
}
