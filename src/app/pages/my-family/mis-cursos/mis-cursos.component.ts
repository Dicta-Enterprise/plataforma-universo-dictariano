import { Component } from '@angular/core';

interface Curso {
  id: number;
  // Id real de un curso en back-nest-universo-dicta: piloto para probar el flujo de
  // reproduccion (app-curso-short) desde "Mis Cursos", sin login ni backend nuevo -- los
  // demas campos de esta tarjeta siguen siendo mock (ver cursosData mas abajo).
  cursoId: string;
  titulo: string;
  imagen: string;
  nombre: string;
  progreso: number;
}

type CursosPorTab = Record<string, Curso[]>;

// Curso real usado para la prueba de flujo (modulos gratis ya cargados en Bunny Stream).
// Es el UNICO curso en todo el backend que hoy tiene video cargado -- por eso solo una tarjeta
// mock queda conectada a el; las demas se marcan "Proximamente" (cursoId: '') en vez de apuntar
// las 5 al mismo curso, que era el bug que reporto Carlos.
const CURSO_ID_PILOTO = '6ab5b3f61d6e4e00c907a074';

@Component({
  selector: 'app-mis-cursos',
  templateUrl: './mis-cursos.component.html',
  styleUrls: ['./mis-cursos.component.css'],
})
export class MisCursosComponent {
  activeTab = 'mi-cuenta';

  cursosData: CursosPorTab = {
    'mi-cuenta': [
      {
        id: 1,
        cursoId: '',
        titulo: 'Crianza digital',
        imagen:
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=500&q=80',
        nombre: 'TOTIS',
        progreso: 75,
      },
      {
        id: 2,
        cursoId: '',
        titulo: 'Grooming protector',
        imagen:
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80',
        nombre: 'TOTIS',
        progreso: 40,
      },
      {
        id: 3,
        cursoId: '',
        titulo: 'Descuido digital',
        imagen:
          'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=500&q=80',
        nombre: 'TOTIS',
        progreso: 100,
      },
    ],
    joven: [
      {
        id: 4,
        cursoId: '',
        titulo: 'Seguridad en Redes Sociales',
        imagen:
          'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=500&q=80',
        nombre: 'JOVEN',
        progreso: 20,
      },
    ],
    nino: [
      {
        id: 5,
        cursoId: CURSO_ID_PILOTO,
        titulo: 'Aventuras en Internet Seguro',
        imagen:
          'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=500&q=80',
        nombre: 'NIÑO',
        progreso: 0,
      },
    ],
  };

  get cursosActuales(): Curso[] {
    return this.cursosData[this.activeTab] || [];
  }

  get rellenosCards(): number[] {
    const resto = this.cursosActuales.length % 3;
    if (resto === 0) return [];
    const cantidadFaltantes = 3 - resto;
    return Array(cantidadFaltantes).fill(0);
  }

  // Mismo criterio que usaria un backend real: progreso > 0 = ya empezo a ver algun video.
  etiquetaPlay(curso: Curso): string {
    if (!curso.cursoId) return 'Próximamente';
    return curso.progreso > 0 ? 'Seguir viendo' : 'Iniciar curso';
  }
}
