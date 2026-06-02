import { Injectable, signal, computed } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class FavoritosService {
  private readonly KEY = 'favoritos_ids';
  private ids = signal<number[]>(this.cargar());

  total = computed(() => this.ids().length);

  esFavorito(id: number): boolean {
    return this.ids().includes(id);
  }

  toggle(id: number): void {
    this.ids.update(lista =>
      lista.includes(id) ? lista.filter(i => i !== id) : [...lista, id]
    );
    localStorage.setItem(this.KEY, JSON.stringify(this.ids()));
  }

  private cargar(): number[] {
    try {
      return JSON.parse(localStorage.getItem(this.KEY) || '[]');
    } catch {
      return [];
    }
  }
}
