import { Component } from '@angular/core';
import { Cursos } from 'src/app/core/class/models/cursos/Cursos.class';

// Issue #96: interfaz de "Mis Cursos" dentro de Gestion Familiar. Solo estructura visual con
// datos simulados (mock) -- sin consumo de API, sin logica de negocio real, sin navegar al
// detalle del curso (tal como pide el issue). El dia que esto se conecte al backend, solo hay
// que reemplazar "cursosPorCuenta" por la llamada real -- la plantilla ya espera un Cursos[].
//
// "categoriaId" en el mock usa los ids reales de Categoria (Padres/Jovenes/Niños) porque
// app-card-curso resuelve la etiqueta de categoria buscando por ese id, no por el texto
// "categoria" -- si cambian en la base, solo deja de verse la etiqueta, no rompe nada.
const CATEGORIA_ID = {
  padres: '689e130abb9772d4bb7b983f',
  jovenes: '689e12c5bb9772d4bb7b983e',
  ninos: '689e35179ea8c5a0572ee845',
};

@Component({
  selector: 'app-my-courses',
  templateUrl: './my-courses.component.html',
  styleUrls: ['./my-courses.component.css'],
})
export class MyCoursesComponent {
  activeTab: 'mi-cuenta' | 'joven' | 'nino' = 'mi-cuenta';
  searchQuery = '';

  private readonly cursosPorCuenta: Record<'mi-cuenta' | 'joven' | 'nino', Cursos[]> = {
    'mi-cuenta': [
      new Cursos({
        id: 1,
        nombre: 'Ciudadanía digital para toda la familia',
        imagen:
          'https://images.unsplash.com/photo-1588702547923-7093a6c3ba33?auto=format&fit=crop&w=600&q=80',
        categoriaId: CATEGORIA_ID.padres,
        duracionSemanas: 4,
      }),
    ],
    joven: [
      new Cursos({
        id: 2,
        nombre: 'Redes sociales: uso responsable',
        imagen:
          'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=600&q=80',
        categoriaId: CATEGORIA_ID.jovenes,
        duracionSemanas: 4,
      }),
      new Cursos({
        id: 3,
        nombre: 'Cyberbullying: cómo identificarlo',
        imagen:
          'https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=600&q=80',
        categoriaId: CATEGORIA_ID.jovenes,
        duracionSemanas: 4,
      }),
    ],
    nino: [
      new Cursos({
        id: 4,
        nombre: 'Aprende jugando: internet seguro',
        imagen:
          'https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&w=600&q=80',
        categoriaId: CATEGORIA_ID.ninos,
        duracionSemanas: 4,
      }),
    ],
  };

  get cursosFiltrados(): Cursos[] {
    const query = this.searchQuery.trim().toLowerCase();
    const cursos = this.cursosPorCuenta[this.activeTab];
    if (!query) return cursos;
    return cursos.filter((curso) => curso.nombre.toLowerCase().includes(query));
  }

  // Igual que app-associated-account-card: siempre se ven minimo 3 espacios, los que sobran
  // quedan como tarjeta vacia ("+") para ir a comprar un curso nuevo de esa cuenta.
  get tarjetasParaMostrar(): (Cursos | null)[] {
    const tarjetas: (Cursos | null)[] = [...this.cursosFiltrados];
    while (tarjetas.length < 3) {
      tarjetas.push(null);
    }
    return tarjetas;
  }

  get targetDeLaCuenta(): 'padres' | 'jovenes' | 'ninos' {
    if (this.activeTab === 'joven') return 'jovenes';
    if (this.activeTab === 'nino') return 'ninos';
    return 'padres';
  }

  // Mismos colores por categoria que ya usa app-slider-courses en el home (home.component.html
  // / slider-courses.component.ts) -- para que app-card-curso se vea igual aca que alla.
  get primaryColor(): string {
    if (this.activeTab === 'joven') return 'var(--color-joven)';
    if (this.activeTab === 'nino') return 'var(--color-nino)';
    return 'var(--color-padre)';
  }

  get secondaryColor(): string {
    if (this.activeTab === 'joven') return '#b38f00';
    if (this.activeTab === 'nino') return '#156B2B';
    return '#1a8fb3';
  }
}
