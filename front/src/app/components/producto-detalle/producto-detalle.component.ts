import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Producto, Comentario } from '../../models/producto.model';
import { ProductoService } from '../../services/producto.service';
import { FavoritosService } from '../../services/favoritos.service';

@Component({
  selector: 'app-producto-detalle',
  imports: [CommonModule, FormsModule],
  templateUrl: './producto-detalle.component.html',
  styleUrl: './producto-detalle.component.css'
})
export class ProductoDetalleComponent implements OnChanges {
  @Input() producto: Producto | null = null;
  @Output() cerrar = new EventEmitter<void>();
  @Output() agregar = new EventEmitter<Producto>();

  comentarios = signal<Comentario[]>([]);
  cargandoComentarios = signal(false);
  enviando = signal(false);

  nuevoComentario = { usuario: '', calificacion: 5, comentario: '' };

  constructor(private productoService: ProductoService, public favoritosService: FavoritosService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['producto'] && this.producto?.id) {
      this.cargarComentarios();
    }
  }

  cargarComentarios(): void {
    if (!this.producto?.id) return;
    this.cargandoComentarios.set(true);
    this.productoService.obtenerComentarios(this.producto.id).subscribe({
      next: (data) => {
        this.comentarios.set(data);
        this.cargandoComentarios.set(false);
      },
      error: () => this.cargandoComentarios.set(false)
    });
  }

  promedioCalificacion(): number {
    const lista = this.comentarios();
    if (lista.length === 0) return 0;
    return lista.reduce((sum, c) => sum + c.calificacion, 0) / lista.length;
  }

  estrellas(n: number): boolean[] {
    return Array.from({ length: 5 }, (_, i) => i < Math.round(n));
  }

  setCalificacion(valor: number): void {
    this.nuevoComentario.calificacion = valor;
  }

  enviarComentario(): void {
    if (!this.producto?.id || !this.nuevoComentario.usuario) return;
    this.enviando.set(true);
    this.productoService.agregarComentario(this.producto.id, this.nuevoComentario).subscribe({
      next: (comentario) => {
        this.comentarios.update(lista => [comentario, ...lista]);
        this.nuevoComentario = { usuario: '', calificacion: 5, comentario: '' };
        this.enviando.set(false);
      },
      error: () => this.enviando.set(false)
    });
  }

  getImagenUrl(imagen: string | undefined): string {
    if (!imagen) return 'https://placehold.co/600x400?text=Sin+Imagen';
    return this.productoService.getImagenUrl(imagen);
  }

  cerrarModal(): void {
    this.cerrar.emit();
  }

  toggleFavorito(event: Event, id: number | undefined): void {
    event.stopPropagation();
    if (!id) return;
    this.favoritosService.toggle(id);
  }

  esFavorito(id: number | undefined): boolean {
    if (!id) return false;
    return this.favoritosService.esFavorito(id);
  }
}
