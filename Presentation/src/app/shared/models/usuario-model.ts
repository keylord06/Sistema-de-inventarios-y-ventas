export interface UsuarioModel {
  id?: number;
  username: string;
  password?: string;
  rol_id: number;
  activo?: boolean;
}
