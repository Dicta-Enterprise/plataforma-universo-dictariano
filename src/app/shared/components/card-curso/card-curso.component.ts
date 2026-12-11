import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Cursos } from 'src/app/core/class/models';
import { CartService } from 'src/app/core/services/cart/cart.service';
import { CategoriaFacade } from 'src/app/shared/patterns/facade/models/categoria-facade';
import { AuthService } from 'src/app/pages/auth/services/auth.service';
import { TempAccountService } from 'src/app/pages/auth/services/temp-account.service';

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
    private readonly tempAccountService: TempAccountService,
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
  private esCursoGratis(curso?: Cursos): boolean {
    if (!curso) return false;
    const precioCero = Number(curso.precio) === 0;
    const tieneModuloGratis = Array.isArray(curso.modulos)
      ? curso.modulos.some((m) => Boolean(m?.esGratis))
      : false;
    return precioCero || tieneModuloGratis;
  }

  private guardarFlujoPostRegistro(curso?: Cursos): void {
    const esGratis = this.esCursoGratis(curso);
    sessionStorage.setItem('isCarrito', 'true');
    sessionStorage.setItem('pendingCursoId', String(curso?.id ?? ''));
    sessionStorage.setItem('pendingFlujoTipo', esGratis ? 'gratis' : 'pago');
    this.router.navigate(['/auth/register']);
  }

  agregarAlCarrito(): void {
    if (!this.auth.isLoggedIn() && !this.auth.hasTempAccount) {
      this.guardarFlujoPostRegistro(this.curso);
      return;
    }
    this.cart.addToCart(this.curso);
  }

  verShort(curso: Cursos): void {
    const objetivo = curso ?? this.curso;
    if (!objetivo?.id) return;

    if (!this.auth.isLoggedIn() && !this.auth.hasTempAccount) {
      this.guardarFlujoPostRegistro(objetivo);
      return;
    }

    this.router.navigate(['/courses/short', objetivo.id]);
  }
}
