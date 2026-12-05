import { Component, inject, signal } from '@angular/core';
import { FormField, form, required, schema } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { AuthService } from '../../../../../core/auth/auth.service';
import { USUARIOS_PRUEBA } from '../../../../../core/auth/usuarios-prueba';

interface Credenciales {
  usuario: string;
  password: string;
}

const validarCredenciales = schema<Credenciales>((c) => {
  required(c.usuario, { message: 'Escribe tu usuario.' });
  required(c.password, { message: 'Escribe tu contraseña.' });
});

/** Pantalla de acceso: /login. Al ingresar lleva al dashboard. */
@Component({
  selector: 'app-login',
  imports: [FormField],
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** En pruebas el login abre lleno con el primer usuario de prueba. */
  protected readonly credenciales = signal<Credenciales>({
    usuario: USUARIOS_PRUEBA[0].usuario,
    password: USUARIOS_PRUEBA[0].password,
  });
  protected readonly formulario = form(this.credenciales, validarCredenciales);

  protected readonly mostrarPassword = signal(false);
  protected readonly ingresando = signal(false);
  protected readonly error = signal('');

  protected ingresar(): void {
    this.formulario().markAsTouched();
    if (this.formulario().invalid()) return;

    const { usuario, password } = this.credenciales();
    this.error.set('');
    this.ingresando.set(true);
    this.auth.ingresar(usuario, password).subscribe({
      next: () => this.router.navigateByUrl('/dashboard'),
      error: (e: Error) => this.alFallar(e.message),
    });
  }

  private alFallar(mensaje: string): void {
    this.ingresando.set(false);
    this.error.set(mensaje);
    this.formulario.password().value.set('');
  }
}
