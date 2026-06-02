import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CarritoService } from '../../services/carrito.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {
  constructor(
    public carritoService: CarritoService,
    public authService: AuthService
  ) {}

  get inicialUsuario(): string {
    return (this.authService.usuarioActual()?.nombre || '?').charAt(0).toUpperCase();
  }

  logout(): void {
    this.authService.logout();
  }
}
