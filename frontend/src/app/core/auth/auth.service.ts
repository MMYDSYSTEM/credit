import { Service, computed, signal } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { USUARIOS_PRUEBA } from './usuarios-prueba';

/** Usuario con sesión iniciada. */
export interface Sesion {
  usuario: string;
  nombre: string;
}

/** La sesión dura mientras la pestaña esté abierta. */
const CLAVE_SESION = 'credito.sesion';
/** Pausa breve, como la respuesta de un servidor, para que el botón muestre "Ingresando…". */
const ESPERA_MS = 400;

/** Sesión de la app: ingresar, salir y saber quién está dentro. */
@Service()
export class AuthService {
  private readonly sesion = signal<Sesion | null>(this.leerSesion());

  readonly usuario = this.sesion.asReadonly();
  readonly autenticado = computed(() => this.sesion() !== null);

  /** Reemplazo: POST /api/auth/login. El usuario no distingue mayúsculas; la contraseña sí. */
  ingresar(usuario: string, password: string): Observable<Sesion> {
    const encontrado = USUARIOS_PRUEBA.find(
      (u) => u.usuario === usuario.trim().toLowerCase() && u.password === password,
    );
    if (!encontrado) return throwError(() => new Error('Usuario o contraseña incorrectos.'));

    const sesion = { usuario: encontrado.usuario, nombre: encontrado.nombre };
    this.guardarSesion(sesion);
    return of(sesion).pipe(delay(ESPERA_MS));
  }

  /** Reemplazo: POST /api/auth/logout */
  salir(): void {
    sessionStorage.removeItem(CLAVE_SESION);
    this.sesion.set(null);
  }

  private guardarSesion(sesion: Sesion): void {
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    this.sesion.set(sesion);
  }

  private leerSesion(): Sesion | null {
    const guardada = sessionStorage.getItem(CLAVE_SESION);
    return guardada ? (JSON.parse(guardada) as Sesion) : null;
  }
}
