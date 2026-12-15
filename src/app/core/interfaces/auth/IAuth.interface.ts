export interface IJwtPayload {
  id?: number;
  sub: string;
  email: string;
  idrol: number;
  isTemp?: boolean;
}

export interface ILoginResponse {
  message: string;
}

export interface ILogoutResponse {
  message: string;
}
