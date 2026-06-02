import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService } from '../../services/producto.service';
import { UsuarioService } from '../../services/usuario.service';
import { AuthService } from '../../services/auth.service';
import { Producto } from '../../models/producto.model';
import { UsuarioAdmin } from '../../models/usuario.model';

type Tab = 'agregar' | 'productos' | 'usuarios';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {

  tabActiva: Tab = 'agregar';
  categorias = ['Electrónica', 'Ropa', 'Hogar', 'Deportes', 'Alimentos', 'Juguetes', 'Otros'];

  // ── Tab: Agregar producto ──────────────────────────
  nuevoProducto = this.productoVacio();
  imagenSeleccionada: File | null = null;
  previstaImagen: string | null = null;
  enviando = signal(false);
  exitoAgregar = signal('');
  errorAgregar = signal('');

  // ── Tab: Gestionar productos ───────────────────────
  productos: Producto[] = [];
  cargandoProductos = signal(false);
  productoEditando: Producto | null = null;
  editForm = this.productoVacio();
  imagenEditar: File | null = null;
  guardandoEdicion = signal(false);
  errorProductos = signal('');

  // ── Tab: Usuarios ──────────────────────────────────
  usuarios: UsuarioAdmin[] = [];
  cargandoUsuarios = signal(false);
  errorUsuarios = signal('');

  constructor(
    public authService: AuthService,
    private productoService: ProductoService,
    private usuarioService: UsuarioService
  ) {}

  ngOnInit(): void {}

  cambiarTab(tab: Tab): void {
    this.tabActiva = tab;
    if (tab === 'productos' && !this.productos.length) this.cargarProductos();
    if (tab === 'usuarios' && !this.usuarios.length) this.cargarUsuarios();
  }

  // ── Agregar producto ───────────────────────────────

  private productoVacio() {
    return { nombre: '', descripcion: '', precio: null as number | null, stock: null as number | null, categoria: '' };
  }

  onImagenSeleccionada(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) {
      this.imagenSeleccionada = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => { this.previstaImagen = e.target?.result as string; };
      reader.readAsDataURL(this.imagenSeleccionada);
    }
  }

  quitarImagen(): void { this.imagenSeleccionada = null; this.previstaImagen = null; }

  enviarFormulario(): void {
    if (!this.nuevoProducto.nombre.trim()) { this.errorAgregar.set('El nombre es obligatorio'); return; }
    if (!this.nuevoProducto.precio || this.nuevoProducto.precio <= 0) { this.errorAgregar.set('El precio debe ser mayor a 0'); return; }

    this.enviando.set(true);
    this.errorAgregar.set('');
    this.exitoAgregar.set('');

    const fd = new FormData();
    fd.append('nombre', this.nuevoProducto.nombre);
    fd.append('descripcion', this.nuevoProducto.descripcion);
    fd.append('precio', this.nuevoProducto.precio.toString());
    fd.append('stock', (this.nuevoProducto.stock || 0).toString());
    fd.append('categoria', this.nuevoProducto.categoria);
    if (this.imagenSeleccionada) fd.append('imagen', this.imagenSeleccionada);

    this.productoService.crear(fd).subscribe({
      next: () => {
        this.exitoAgregar.set('✅ Producto creado exitosamente');
        this.enviando.set(false);
        this.nuevoProducto = this.productoVacio();
        this.imagenSeleccionada = null;
        this.previstaImagen = null;
        if (this.productos.length) this.cargarProductos();
      },
      error: () => {
        this.errorAgregar.set('❌ Error al crear el producto. Verifica que el backend esté corriendo.');
        this.enviando.set(false);
      }
    });
  }

  // ── Gestionar productos ────────────────────────────

  cargarProductos(): void {
    this.cargandoProductos.set(true);
    this.errorProductos.set('');
    this.productoService.obtenerTodos().subscribe({
      next: (data) => { this.productos = data; this.cargandoProductos.set(false); },
      error: () => { this.errorProductos.set('Error al cargar productos'); this.cargandoProductos.set(false); }
    });
  }

  iniciarEdicion(p: Producto): void {
    this.productoEditando = p;
    this.editForm = {
      nombre: p.nombre,
      descripcion: p.descripcion,
      precio: p.precio,
      stock: p.stock,
      categoria: p.categoria
    };
    this.imagenEditar = null;
  }

  onImagenEditar(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.[0]) this.imagenEditar = input.files[0];
  }

  guardarEdicion(): void {
    if (!this.productoEditando?.id) return;
    this.guardandoEdicion.set(true);

    const fd = new FormData();
    fd.append('nombre', this.editForm.nombre);
    fd.append('descripcion', this.editForm.descripcion || '');
    fd.append('precio', String(this.editForm.precio || 0));
    fd.append('stock', String(this.editForm.stock || 0));
    fd.append('categoria', this.editForm.categoria || '');
    if (this.imagenEditar) fd.append('imagen', this.imagenEditar);

    this.productoService.actualizar(this.productoEditando.id, fd).subscribe({
      next: () => { this.guardandoEdicion.set(false); this.productoEditando = null; this.cargarProductos(); },
      error: () => this.guardandoEdicion.set(false)
    });
  }

  cancelarEdicion(): void { this.productoEditando = null; this.imagenEditar = null; }

  eliminarProducto(id: number): void {
    if (!confirm('¿Eliminar este producto?')) return;
    this.productoService.eliminar(id).subscribe({
      next: () => { this.productos = this.productos.filter(p => p.id !== id); },
      error: () => this.errorProductos.set('Error al eliminar el producto')
    });
  }

  getImagenUrl(filename: string): string {
    return this.productoService.getImagenUrl(filename);
  }

  // ── Usuarios ───────────────────────────────────────

  cargarUsuarios(): void {
    this.cargandoUsuarios.set(true);
    this.errorUsuarios.set('');
    this.usuarioService.getAllUsuarios().subscribe({
      next: (data) => { this.usuarios = data; this.cargandoUsuarios.set(false); },
      error: () => { this.errorUsuarios.set('Error al cargar usuarios'); this.cargandoUsuarios.set(false); }
    });
  }

  eliminarUsuario(id: number, nombre: string): void {
    if (!confirm(`¿Eliminar al usuario "${nombre}"? Esta acción no se puede deshacer.`)) return;
    this.usuarioService.deleteUsuario(id).subscribe({
      next: () => { this.usuarios = this.usuarios.filter(u => u.id !== id); },
      error: (err) => this.errorUsuarios.set(err.error?.error || 'Error al eliminar usuario')
    });
  }
}
