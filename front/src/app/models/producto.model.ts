export interface Producto {
  id?: number;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  categoria: string;
  imagen?: string;
  creado_at?: string;
  usuario_id?: number;
  vendedor_id?: number;
  vendedor_nombre?: string;
  vendedor_tienda?: string;
  vendedor_ciudad?: string;
  vendedor_foto?: string;
}

export interface Comentario {
  id?: number;
  producto_id: number;
  usuario: string;
  calificacion: number;
  comentario: string;
  creado_at?: string;
}   