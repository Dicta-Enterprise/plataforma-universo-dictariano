import { AuthCredentials } from './auth-credentials.class';

export class Register extends AuthCredentials {
  nombre: string;
  apellido: string;
  confirmPassword: string;

  constructor(register: Partial<Register> = {}) {
    super(register);
    this.nombre = register.nombre || '';
    this.apellido = register.apellido || '';
    this.confirmPassword = register.confirmPassword || '';
  }

  static fromJson(register: unknown): Register {
    const casted = register as Record<string, unknown>;
    return new Register({
      nombre: casted['nombre'] as string,
      apellido: casted['apellido'] as string,
      email: casted['email'] as string,
    });
  }

  static toJson(register: Register): unknown {
    return {
      nombre: register.nombre,
      apellido: register.apellido,
      email: register.email,
      password: register.password,
      confirmPassword: register.confirmPassword,
    };
  }
}
