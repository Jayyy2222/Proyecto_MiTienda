import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CarritoService } from '../../services/carrito.service';

@Component({
  selector: 'app-carrito',
  imports: [CommonModule, RouterLink],
  templateUrl: './carrito.component.html',
  styleUrl: './carrito.component.css'
})
export class CarritoComponent {

  pedidoConfirmado = false;

  constructor(public carritoService: CarritoService) {}

  confirmarPedido(): void {
    if (this.carritoService.totalItems() === 0) return;
    this.pedidoConfirmado = true;
    this.carritoService.vaciar();
  }

  getImagenUrl(imagen: string | undefined): string {
    if (!imagen) return 'https://placehold.co/80x80?text=?';
    return `http://localhost:3000/uploads/${imagen}`;
  }
}