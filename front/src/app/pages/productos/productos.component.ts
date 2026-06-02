import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductoService } from '../../services/producto.service';
import { CarritoService } from '../../services/carrito.service';
import { FavoritosService } from '../../services/favoritos.service';
import { Producto } from '../../models/producto.model';
import { ProductoDetalleComponent } from '../../components/producto-detalle/producto-detalle.component';

@Component({
  selector: 'app-productos',
  imports: [CommonModule, ProductoDetalleComponent],
  templateUrl: './productos.component.html',
  styleUrl: './productos.component.css'
})
export class ProductosComponent implements OnInit {

  productos = signal<Producto[]>([]);
  cargando = signal(true);
  error = signal('');
  agregado = signal<number | null>(null);
  productoSeleccionado = signal<Producto | null>(null);

  constructor(
    private productoService: ProductoService,
    public carritoService: CarritoService
    , public favoritosService: FavoritosService
  ) {}

  ngOnInit(): void {
    this.cargarProductos();
  }

  cargarProductos(): void {
    this.cargando.set(true);
    this.error.set('');
    this.productoService.obtenerTodos().subscribe({
      next: (data) => {
        this.productos.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo conectar con el servidor.');
        this.cargando.set(false);
      }
    });
  }

  agregarAlCarrito(producto: Producto): void {
    this.carritoService.agregar(producto);
    // Mostrar feedback visual por 1 segundo
    this.agregado.set(producto.id!);
    setTimeout(() => this.agregado.set(null), 1000);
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

  abrirDetalle(producto: Producto): void {
    this.productoSeleccionado.set(producto);
  }

  cerrarDetalle(): void {
    this.productoSeleccionado.set(null);
  }

  agregarDesdeDetalle(producto: Producto): void {
    this.agregarAlCarrito(producto);
    this.cerrarDetalle();
  }

  eliminarProducto(id: number): void {
    if (!confirm('¿Seguro que quieres eliminar este producto?')) return;
    this.productoService.eliminar(id).subscribe({
      next: () => {
        this.productos.update(lista => lista.filter(p => p.id !== id));
        if (this.productoSeleccionado()?.id === id) this.cerrarDetalle();
      },
      error: () => alert('Error al eliminar el producto')
    });
  }

  getImagenUrl(imagen: string | undefined): string {
    if (!imagen) return 'https://placehold.co/300x200?text=Sin+Imagen';
    return this.productoService.getImagenUrl(imagen);
  }
}