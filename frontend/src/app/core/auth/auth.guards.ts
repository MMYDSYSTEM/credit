import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Solo con sesión: si no hay, lleva al login. */
export const conSesion: CanActivateFn = () =>
  inject(AuthService).autenticado() || inject(Router).createUrlTree(['/login']);

/** Solo sin sesión (el login): si ya hay una, lleva al dashboard. */
export const sinSesion: CanActivateFn = () =>
  !inject(AuthService).autenticado() || inject(Router).createUrlTree(['/dashboard']);
