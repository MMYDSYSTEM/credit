import { email, maxLength, minLength, pattern, required, schema } from '@angular/forms/signals';

const PATRON_NOMBRE = /^\p{L}[\p{L}\s'-]*$/u;
const MAX_NOMBRE = 60;
const LONGITUD_CURP = 18;
const LONGITUD_RFC = 13;

/** Datos de una persona: los usan el registro del cliente en préstamos y la edición en clientes. */
export interface DatosPersona {
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  curp: string;
  rfc: string;
  email: string;
}

/** Validaciones de nombre, apellidos, CURP, RFC y email. */
export const validarPersona = schema<DatosPersona>((c) => {
  for (const campo of [c.nombre, c.apellidoPaterno, c.apellidoMaterno]) {
    required(campo);
    maxLength(campo, MAX_NOMBRE);
    pattern(campo, PATRON_NOMBRE, { message: 'Usa solo letras, espacios, guion o apóstrofo, y empieza con una letra.' });
  }

  required(c.curp);
  minLength(c.curp, LONGITUD_CURP, { message: `La CURP debe tener ${LONGITUD_CURP} caracteres.` });
  maxLength(c.curp, LONGITUD_CURP, { message: `La CURP debe tener ${LONGITUD_CURP} caracteres.` });

  minLength(c.rfc, LONGITUD_RFC, { message: `El RFC debe tener ${LONGITUD_RFC} caracteres.` });
  maxLength(c.rfc, LONGITUD_RFC, { message: `El RFC debe tener ${LONGITUD_RFC} caracteres.` });

  email(c.email);
});
