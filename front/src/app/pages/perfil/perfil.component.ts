import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UsuarioService } from '../../services/usuario.service';
import { ProductoService } from '../../services/producto.service';
import { PerfilUsuario, ProductoResumen } from '../../models/usuario.model';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.css'
})
export class PerfilComponent implements OnInit {
  perfil: PerfilUsuario | null = null;
  cargando = signal(true);
  guardando = signal(false);
  editando = signal(false);
  exito = signal('');
  error = signal('');

  form = {
    nombre: '',
    telefono: '',
    nombre_tienda: '',
    descripcion_tienda: '',
    direccion: '',
    ciudad: ''
  };

  fotoSeleccionada: File | null = null;
  fotoPrevia: string | null = null;

  constructor(
    private usuarioService: UsuarioService,
    private productoService: ProductoService
  ) {}

  ngOnInit(): void {
    this.cargarPerfil();
  }

  cargarPerfil(): void {
    this.cargando.set(true);
    this.usuarioService.getMiPerfil().subscribe({
      next: (data) => {
        this.perfil = data;
        this.form = {
          nombre: data.nombre || '',
          telefono: data.telefono || '',
          nombre_tienda: data.nombre_tienda || '',
          descripcion_tienda: data.descripcion_tienda || '',
          direccion: data.direccion || '',
          ciudad: data.ciudad || ''
        };
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('Error al cargar el perfil');
        this.cargando.set(false);
      }
    });
  }

  onFotoSeleccionada(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) {
      this.fotoSeleccionada = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => { this.fotoPrevia = e.target?.result as string; };
      reader.readAsDataURL(this.fotoSeleccionada);
    }
  }

  guardar(): void {
    this.guardando.set(true);
    this.exito.set('');
    this.error.set('');

    const fd = new FormData();
    Object.entries(this.form).forEach(([key, val]) => fd.append(key, val));
    if (this.fotoSeleccionada) fd.append('foto_perfil', this.fotoSeleccionada);

    this.usuarioService.updateMiPerfil(fd).subscribe({
      next: (actualizado) => {
        this.perfil = { ...this.perfil, ...actualizado };
        this.editando.set(false);
        this.fotoSeleccionada = null;
        this.fotoPrevia = null;
        this.exito.set('Perfil actualizado correctamente');
        this.guardando.set(false);
        setTimeout(() => this.exito.set(''), 3000);
      },
      error: (err) => {
        this.error.set(err.error?.error || 'Error al guardar el perfil');
        this.guardando.set(false);
      }
    });
  }

  cancelarEdicion(): void {
    if (this.perfil) {
      this.form = {
        nombre: this.perfil.nombre || '',
        telefono: this.perfil.telefono || '',
        nombre_tienda: this.perfil.nombre_tienda || '',
        descripcion_tienda: this.perfil.descripcion_tienda || '',
        direccion: this.perfil.direccion || '',
        ciudad: this.perfil.ciudad || ''
      };
    }
    this.fotoSeleccionada = null;
    this.fotoPrevia = null;
    this.error.set('');
    this.editando.set(false);
  }

  getFotoUrl(filename: string): string {
    return this.usuarioService.getFotoUrl(filename);
  }

  getImagenUrl(filename: string): string {
    return this.productoService.getImagenUrl(filename);
  }

  get iniciales(): string {
    return (this.perfil?.nombre || '?').charAt(0).toUpperCase();
  }
}
