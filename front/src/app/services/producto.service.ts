import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Producto, Comentario } from '../models/producto.model';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {

  private apiUrl = 'http://localhost:3000/api/productos';

  constructor(private http: HttpClient) {}

  // Obtener todos los productos
  obtenerTodos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(this.apiUrl);
  }

  // Obtener un producto por ID
  obtenerPorId(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.apiUrl}/${id}`);
  }

  // Crear producto con imagen (FormData)
  crear(formData: FormData): Observable<any> {
    return this.http.post(this.apiUrl, formData);
  }

  // Actualizar producto (admin)
  actualizar(id: number, formData: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, formData);
  }

  // Eliminar producto
  eliminar(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  obtenerComentarios(productoId: number): Observable<Comentario[]> {
    return this.http.get<Comentario[]>(`${this.apiUrl}/${productoId}/comentarios`);
  }

  agregarComentario(productoId: number, datos: { usuario: string; calificacion: number; comentario: string }): Observable<Comentario> {
    return this.http.post<Comentario>(`${this.apiUrl}/${productoId}/comentarios`, datos);
  }

  // Obtener URL completa de imagen
  getImagenUrl(nombreArchivo: string): string {
    return `http://localhost:3000/uploads/${nombreArchivo}`;
  }
}