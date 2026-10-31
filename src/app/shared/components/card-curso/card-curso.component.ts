import { Component, Input } from '@angular/core';
import { Curso } from 'src/app/core/class/curso/curso.class';
import { Router } from '@angular/router';
import { CartService } from 'src/app/core/services/cart/cart.service';
import { CategoriaFacade } from 'src/app/shared/patterns/facade/models/categoria-facade';

@Component({
  selector: 'app-card-curso',
  templateUrl: './card-curso.component.html',
  styleUrls: ['./card-curso.component.css']
})

export class CardCursoComponent{
  @Input() curso!: Curso;
  @Input() bg_color:string;
  @Input() primary_color!:string;
  @Input() secondary_color!:string;
  cantidad_en_carrito = 0;
  isPhone = false;
  readonly iconosBeneficio = ['pi-eye', 'pi-shield', 'pi-users'];

  constructor(
  private readonly router: Router,
  private readonly cart: CartService,
  private readonly categoriaFacade: CategoriaFacade
  ) {
    this.setIsPhone();
    window.addEventListener('resize', () => {
      this.setIsPhone();
    });
  }

  public setIsPhone():void{
    this.isPhone = innerWidth < 500;
  }

  get categoriaNombre(): string {
    return this.categoriaFacade.categorias$.value.find(c => c.id === this.curso.categoriaId)?.nombre ?? '';
  }

  get estrellas(): boolean[] {
    const llenas = Math.round(this.curso.rating || 0);
    return [1, 2, 3, 4, 5].map(n => n <= llenas);
  }

  get beneficiosVisibles() {
    return (this.curso.beneficios ?? []).filter(b => b.titulo).slice(0, 3);
  }

  public get dynamicHoverClass(): string {
    return 'hover:shadow-[0_0_20px_'+this.primary_color+']';
  }


  irADetalle() {
    // Solo navega si el curso existe y tiene id
    if (this.curso && this.curso.id) {
      this.router.navigate(['/courses/detalle', this.curso.id]);
    }
  }
  agregarAlCarrito() {
    this.cart.addToCart(this.curso);
    // Opcional: notificación o feedback
  }
  getCursoCarrito(){
    this.cantidad_en_carrito = 0;
    this.cart.items.forEach(e => {
      if(e.id == this.curso.id){
        this.cantidad_en_carrito += 1;
      }
    });
    return this.cantidad_en_carrito;
  }
}
