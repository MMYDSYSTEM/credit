import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import {
  FormField,
  disabled,
  email,
  form,
  max,
  maxLength,
  min,
  minLength,
  pattern,
  required,
} from '@angular/forms/signals';
import { ButtonDirective } from 'primeng/button';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { ValidateInput } from '../../../../../shared/ui/validate-input/validate-input';

interface Prueba {
  nombre: string;
  correo: string;
  telefono: string;
  rfc: string;
  codigoPostal: string;
  monto: number | null;
  comentario: string;
  bloqueado: string;
}

const valoresIniciales: Prueba = {
  nombre: '',
  correo: '',
  telefono: '',
  rfc: '',
  codigoPostal: '',
  monto: null,
  comentario: '',
  bloqueado: 'No Editable',
};

/** Página para probar los componentes de shared/ui (antes era el dashboard): /dashboard/componentes */
@Component({
  selector: 'app-componentes',
  imports: [FormField, JsonPipe, ButtonDirective, InputNumber, InputText, Textarea, ValidateInput],
  templateUrl: './componentes.html',
})
export class Componentes {
  protected readonly modelo = signal<Prueba>({ ...valoresIniciales });
  protected readonly formulario = form(this.modelo, (f) => {
    // Mensajes por defecto
    required(f.nombre);
    minLength(f.nombre, 3);
    maxLength(f.nombre, 50);
    required(f.correo);
    email(f.correo);
    required(f.codigoPostal);
    pattern(f.codigoPostal, /^\d{5}$/);
    required(f.monto);
    min(f.monto, 1000);
    max(f.monto, 50000);
    maxLength(f.comentario, 200);
    // Mensajes propios
    pattern(f.telefono, /^\d{10}$/, { message: 'Escribe 10 dígitos, sin espacios.' });
    required(f.rfc, { message: 'El RFC es obligatorio.' });
    disabled(f.bloqueado);
  });

  protected validar(): void {
    this.formulario().markAsTouched();
  }

  protected limpiar(): void {
    this.modelo.set({ ...valoresIniciales });
    this.formulario().reset();
  }
}
