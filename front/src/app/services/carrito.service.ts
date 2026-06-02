import { Injectable, signal, computed } from '@angular/core';
import { Producto } from '../models/producto.model';

export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

@Injectable({
  providedIn: 'root'
})
export class CarritoService {

  private items = signal<ItemCarrito[]>([]);

  // Total de items en el carrito
  totalItems = computed(() =>
    this.items().reduce((acc, item) => acc + item.cantidad, 0)
  );

  // Total precio
  totalPrecio = computed(() =>
    this.items().reduce((acc, item) => acc + (item.producto.precio * item.cantidad), 0)
  );

  // Obtener todos los items
  obtenerItems() {
    return this.items;
  }

  // Agregar producto al carrito
  agregar(producto: Producto): void {
    const itemExistente = this.items().find(i => i.producto.id === producto.id);

    if (itemExistente) {
      // Si ya existe, aumenta cantidad
      this.items.update(lista =>
        lista.map(i =>
          i.producto.id === producto.id
            ? { ...i, cantidad: i.cantidad + 1 }
            : i
        )
      );
    } else {
      // Si no existe, agrega nuevo
      this.items.update(lista => [...lista, { producto, cantidad: 1 }]);
    }
  }

  // Quitar una unidad
  quitar(productoId: number): void {
    this.items.update(lista =>
      lista
        .map(i => i.producto.id === productoId ? { ...i, cantidad: i.cantidad - 1 } : i)
        .filter(i => i.cantidad > 0)
    );
  }

  // Eliminar item completo
  eliminar(productoId: number): void {
    this.items.update(lista => lista.filter(i => i.producto.id !== productoId));
  }

  // Vaciar carrito
  vaciar(): void {
    this.items.set([]);
  }
}