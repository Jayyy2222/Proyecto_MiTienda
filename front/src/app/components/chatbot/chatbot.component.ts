import { Component, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { timeout, TimeoutError } from 'rxjs';
import { ChatbotService, ChatMessage } from '../../services/chatbot.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.component.html',
  styleUrl: './chatbot.component.css',
})
export class ChatbotComponent implements AfterViewChecked {
  @ViewChild('mensajesContainer') mensajesContainer!: ElementRef;

  abierto = false;
  mensaje = '';
  cargando = false;
  error = '';

  historial: ChatMessage[] = [
    { role: 'assistant', content: '¡Hola! Soy tu asistente de la tienda. ¿En qué te puedo ayudar?' },
  ];

  constructor(private chatbotService: ChatbotService) {}

  ngAfterViewChecked() {
    this.scrollAlFinal();
  }

  toggleChat() {
    this.abierto = !this.abierto;
    this.error = '';
  }

  enviar() {
    const texto = this.mensaje.trim();
    if (!texto || this.cargando) return;

    this.historial.push({ role: 'user', content: texto });
    this.mensaje = '';
    this.cargando = true;
    this.error = '';

    this.chatbotService.sendMessage(this.historial).pipe(
      timeout(125_000)
    ).subscribe({
      next: (res) => {
        this.historial.push({ role: 'assistant', content: res.reply });
        this.cargando = false;
      },
      error: (err) => {
        let msg: string;
        if (err instanceof TimeoutError) {
          msg = 'Sin respuesta. El modelo puede estar cargándose, intenta de nuevo.';
        } else {
          msg = err.error?.error || 'Error al conectar con el asistente.';
        }
        this.error = msg;
        this.historial.pop();
        this.mensaje = texto;
        this.cargando = false;
      },
    });
  }

  onEnter(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.enviar();
    }
  }

  private scrollAlFinal() {
    if (this.mensajesContainer) {
      const el = this.mensajesContainer.nativeElement;
      el.scrollTop = el.scrollHeight;
    }
  }
}
