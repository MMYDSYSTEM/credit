import type { NgValidationError, ValidationError } from '@angular/forms/signals';

const fecha = (d: Date) => d.toLocaleDateString('es-MX');

/**
 * Mensaje que se muestra para un error de Signal Forms.
 * Si el validador trae `message` (p. ej. required(f.rfc, { message: '...' })), ese tiene prioridad.
 */
export function mensajeDeError(error: ValidationError): string {
  if (error.message) return error.message;

  const e = error as NgValidationError;
  switch (e.kind) {
    case 'required':
      return 'Este campo es obligatorio.';
    case 'email':
      return 'Escribe un correo electrónico válido.';
    case 'minLength':
      return `Escribe al menos ${e.minLength} caracteres.`;
    case 'maxLength':
      return `Escribe como máximo ${e.maxLength} caracteres.`;
    case 'min':
      return `El valor mínimo es ${e.min}.`;
    case 'max':
      return `El valor máximo es ${e.max}.`;
    case 'minDate':
      return `La fecha debe ser igual o posterior al ${fecha(e.minDate)}.`;
    case 'maxDate':
      return `La fecha debe ser igual o anterior al ${fecha(e.maxDate)}.`;
    case 'pattern':
      return 'El formato no es válido.';
    case 'parse':
      return 'El valor escrito no es válido.';
    default:
      return 'El valor no es válido.';
  }
}
