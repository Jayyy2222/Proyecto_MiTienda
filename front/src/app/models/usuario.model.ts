export interface PerfilUsuario {
  id: number;
  nombre: string;
  email?: string;
  rol?: string;
  foto_perfil?: string;
  telefono?: string;
  nombre_tienda?: string;
  descripcion_tienda?: string;
  direccion?: string;
  ciudad?: string;
  creado_at?: string;
  total_productos?: number;
  productos?: ProductoResumen[];
}

export interface ProductoResumen {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  categoria: string;
  imagen?: string;
  creado_at?: string;
}

export interface UsuarioAdmin extends PerfilUsuario {
  email: string;
  rol: string;
  total_productos: number;
}
