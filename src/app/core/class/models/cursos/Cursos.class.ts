import { NewActivoState } from 'src/app/shared/enums';
import { Beneficios } from '../../curso/beneficio.class';

interface ImagenesVersion {
  principal?: string;
  secundaria?: string;
}

interface ImagenesCurso {
  // Forma nueva (cursos creados desde el 1-oct-2026 en adelante, una sola imagen, Bunny).
  principal?: string;
  // Forma vieja (cursos creados con Cloudinary: 2 imágenes x 3 tamaños de pantalla).
  pc?: ImagenesVersion;
  tablet?: ImagenesVersion;
  mobile?: ImagenesVersion;
}

export class Cursos {
  id: number;
  nombre: string;
  descripcion: string;
  fechaCreacion: Date;
  fechaActualizacion: Date;
  fechaInicio: Date;
  fechaFinalizacion: Date;
  cantidadAlumnos: string;
  precio: number;
  estado: string;
  imagen: string;
  imagenSecundaria: string;
  video: string;
  duracion: string;
  duracionSemanas: number;
  resumenDescripcion: string;
  categoriaId: string;
  categoria: string;
  profesorId: string;
  idiomaId: string;
  planetaId: string;
  rating: number;
  beneficios: Beneficios[];

  constructor(cursos: Partial<Cursos> = {}) {
    this.id = cursos.id ?? 0;
    this.nombre = cursos.nombre ?? '';
    this.descripcion = cursos.descripcion ?? '';
    this.fechaCreacion = cursos.fechaCreacion ?? new Date();
    this.fechaActualizacion = cursos.fechaActualizacion ?? new Date();
    this.fechaInicio = cursos.fechaInicio ?? new Date();
    this.fechaFinalizacion = cursos.fechaFinalizacion ?? new Date();
    this.cantidadAlumnos = cursos.cantidadAlumnos ?? '';
    this.precio = cursos.precio ?? 0.0;
    this.profesorId = cursos.profesorId ?? '';
    this.estado = cursos.estado ?? NewActivoState.ACTIVO;
    this.imagen = cursos.imagen ?? '';
    this.imagenSecundaria = cursos.imagenSecundaria ?? '';
    this.video = cursos.video ?? '';
    this.duracion = cursos.duracion ?? '';
    this.duracionSemanas = cursos.duracionSemanas ?? 0;
    this.resumenDescripcion = cursos.resumenDescripcion ?? '';
    this.categoriaId = cursos.categoriaId ?? '';
    this.idiomaId = cursos.idiomaId ?? '';
    this.planetaId = cursos.planetaId ?? '';
    this.rating = cursos.rating ?? 0;
    this.beneficios = cursos.beneficios ?? [new Beneficios('','')];
  }

  static fromJson(cursos: unknown): Cursos {
    const casted = cursos as Record<string, unknown>;
    const imagenes = casted['imagenes'] as ImagenesCurso | null | undefined;
    return new Cursos({
      id: casted['id'] as number,
      nombre: casted['nombre'] as string,
      descripcion: casted['descripcion'] as string,
      resumenDescripcion: casted['resumenDescripcion'] as string,
      fechaCreacion: new Date (casted['fechaCreacion'] as string),
      fechaActualizacion: new Date(casted['fechaActualizacion'] as string),
      fechaInicio: new Date(casted['fechaInicio'] as string),
      fechaFinalizacion: new Date((casted['fechaFinal'] ?? casted['fechaFinalizacion']) as string),
      cantidadAlumnos: casted['cantidadAlumnos'] as string,
      precio:  casted['precio'] as number,
      profesorId: casted['profesorId'] as string,
      estado: casted['estado'] as string,
      imagen: (casted['imagen'] as string) || imagenes?.principal || imagenes?.tablet?.principal || imagenes?.pc?.principal || '',
      // Los cursos nuevos (una sola imagen) no tienen secundaria; la tarjeta ya usa `imagen` como respaldo.
      imagenSecundaria: imagenes?.mobile?.secundaria || imagenes?.tablet?.secundaria || '',
      video: casted['video'] as string,
      duracion: casted['duracion'] as string,
      duracionSemanas: casted['duracionSemanas'] as number,
      categoriaId: casted['categoriaId'] as string,
      idiomaId: casted['idiomaId'] as string,
      planetaId: casted['planetaId'] as string,
      rating: ((casted['valoracion'] ?? casted['rating']) as number) ?? 0,
      beneficios: Cursos.leerBeneficios(casted),
    });
  }

  // La API devuelve los beneficios dentro de `categoria` (parámetros en orden incorrecto en el backend).
  private static leerBeneficios(casted: Record<string, unknown>): Beneficios[] {
    const lista = Array.isArray(casted['beneficios'])
      ? casted['beneficios']
      : Array.isArray(casted['categoria'])
        ? casted['categoria']
        : [];
    return (lista as Record<string, unknown>[])
      .filter((b) => b && typeof b['titulo'] === 'string' && b['titulo'])
      .map((b) => new Beneficios(b['titulo'] as string, (b['descripcion'] as string) ?? ''));
  }

   
  static toJson(cursos: Cursos): unknown {
    return {
      //id: cursoManagment.id,
      nombre: cursos.nombre,
      descripcion: cursos.descripcion,
      //fechaCreacion: cursoManagment.fechaCreacion,
      //fechaActualizacion: cursoManagment.fechaActualizacion,
      fechaInicio: cursos.fechaInicio,
      fechaFinalizacion: cursos.fechaFinalizacion,
      cantidadAlumnos: cursos.cantidadAlumnos,
      precio: cursos.precio,
      profesorId: cursos.profesorId,
      estado: cursos.estado,
      imagen: cursos.imagen,
      video: cursos.video,
      duracion: cursos.duracion,
      categoriaId: cursos.categoriaId,
      categoria: cursos.categoria,
      idiomaId: cursos.idiomaId,
      planetaId: cursos.planetaId,
      rating: cursos.rating,
      beneficios: cursos.beneficios,
    };
  }
}
