import { afterNextRender, Component, DestroyRef, ElementRef, Injector, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription, distinctUntilChanged, map } from 'rxjs';
import { AuthService } from '@app/services/auth.service';
import { ChatService } from '@app/services/chat.service';
import { LibroSugerido } from '@app/models/chat.model';

interface MensajeVisible {
  id: string;
  rol: 'usuario' | 'asistente_llm';
  contenido: string;
  libros?: LibroSugerido[];
}

@Component({
  selector: 'app-chatbot',
  imports: [FormsModule, RouterLink],
  templateUrl: './chatbot.component.html',
  styleUrl: './chatbot.component.css',
})
export class ChatbotComponent {
  readonly abierto = signal(false);
  readonly usuarioId = signal<number | null>(null);
  readonly requiereLogin = signal(false);
  readonly mensajes = signal<MensajeVisible[]>([]);
  readonly borrador = signal('');
  readonly cargandoHistorial = signal(false);
  readonly enviando = signal(false);
  readonly errorHistorial = signal<string | null>(null);
  readonly errorEnvio = signal<string | null>(null);
  private readonly auth = inject(AuthService);
  private readonly chat = inject(ChatService);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private peticiones = new Subscription();
  private historialCargado = false;
  private secuencia = 0;
  @ViewChild('listaMensajes') private lista?: ElementRef<HTMLElement>;
  @ViewChild('entradaMensaje') private entrada?: ElementRef<HTMLTextAreaElement>;
  @ViewChild('botonChat') private boton?: ElementRef<HTMLButtonElement>;

  constructor() {
    afterNextRender(() => {
      this.auth.user$.pipe(
        map(user => user?.id ?? null),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      ).subscribe(id => {
        this.peticiones.unsubscribe();
        this.peticiones = new Subscription();
        this.usuarioId.set(this.auth.isAuthenticated() ? id : null);
        this.mensajes.set([]);
        this.borrador.set('');
        this.requiereLogin.set(false);
        this.cargandoHistorial.set(false);
        this.enviando.set(false);
        this.errorHistorial.set(null);
        this.errorEnvio.set(null);
        this.historialCargado = false;
        if (this.abierto() && this.usuarioId()) this.cargarHistorial();
      });
    });
    this.destroyRef.onDestroy(() => this.peticiones.unsubscribe());
  }

  alternar(): void {
    if (this.abierto()) {
      this.cerrar();
      return;
    }
    this.abierto.set(true);
    if (this.usuarioId() && !this.historialCargado) this.cargarHistorial();
    afterNextRender(() => this.entrada?.nativeElement.focus(), { injector: this.injector });
  }

  cerrar(): void {
    this.abierto.set(false);
    this.boton?.nativeElement.focus();
  }

  cargarHistorial(): void {
    if (!this.usuarioId() || this.cargandoHistorial() || this.enviando()) return;
    this.cargandoHistorial.set(true);
    this.errorHistorial.set(null);
    this.peticiones.add(this.chat.obtenerHistorial().subscribe({
      next: historial => {
        this.mensajes.set(historial
          .filter(item => item.rolMensaje === 'usuario' || item.rolMensaje === 'asistente_llm')
          .map(item => ({ id: `historial-${item.id}`, rol: item.rolMensaje, contenido: item.contenido })));
        this.historialCargado = true;
        this.cargandoHistorial.set(false);
        this.irAlFinal();
      },
      error: (error: HttpErrorResponse) => {
        this.cargandoHistorial.set(false);
        this.comprobarSesion(error);
        this.errorHistorial.set('No se pudo cargar tu conversación. Puedes volver a intentarlo.');
      },
    }));
  }

  enviar(): void {
    const mensaje = this.borrador().trim();
    if (!mensaje || mensaje.length > 2000 || !this.usuarioId() || this.requiereLogin() ||
        this.enviando() || this.cargandoHistorial()) return;
    this.errorEnvio.set(null);
    this.borrador.set('');
    this.enviando.set(true);
    this.mensajes.update(mensajes => [...mensajes,
      { id: `usuario-${++this.secuencia}`, rol: 'usuario', contenido: mensaje }]);
    this.irAlFinal();
    this.peticiones.add(this.chat.enviarMensaje(mensaje).subscribe({
      next: respuesta => {
        this.enviando.set(false);
        this.mensajes.update(mensajes => [...mensajes, {
          id: `asistente-${++this.secuencia}`,
          rol: 'asistente_llm',
          contenido: respuesta.respuesta,
          libros: respuesta.librosSugeridos || [],
        }]);
        this.irAlFinal();
        afterNextRender(() => this.entrada?.nativeElement.focus(), { injector: this.injector });
      },
      error: (error: HttpErrorResponse) => {
        this.enviando.set(false);
        this.comprobarSesion(error);
        this.errorEnvio.set(error.status === 0
          ? 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.'
          : 'El asistente no pudo responder en este momento. Vuelve a intentarlo más tarde.');
        this.irAlFinal();
      },
    }));
  }

  alPulsarEnter(event: Event): void {
    const tecla = event as KeyboardEvent;
    if (!tecla.shiftKey && !tecla.isComposing) {
      tecla.preventDefault();
      this.enviar();
    }
  }

  iniciarSesion(): void {
    if (this.requiereLogin()) this.auth.logout();
    this.cerrar();
    void this.router.navigate(['/']).then(() => {
      afterNextRender(() => {
        const modal = document.getElementById('loginModal');
        const bootstrap = (window as Window & { bootstrap?: {
          Modal: { getOrCreateInstance(element: HTMLElement): { show(): void } };
        } }).bootstrap;
        if (modal) bootstrap?.Modal.getOrCreateInstance(modal).show();
      }, { injector: this.injector });
    });
  }

  private comprobarSesion(error: HttpErrorResponse): void {
    if (error.status === 401 || error.status === 403) this.requiereLogin.set(true);
  }

  private irAlFinal(): void {
    afterNextRender(() => {
      const lista = this.lista?.nativeElement;
      if (lista) lista.scrollTop = lista.scrollHeight;
    }, { injector: this.injector });
  }
}
