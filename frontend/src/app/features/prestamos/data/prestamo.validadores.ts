import { required, schema, validate } from '@angular/forms/signals';
import { formatoMoneda } from '../../../shared/data/formatos';
import { Prestamo } from './prestamo.model';

export const validarDiario = schema<Prestamo>((p) => {
  required(p.monto);
  validate(p.monto, ({ value }) => {
    const monto = value();
    return monto !== null && monto <= 0
      ? { kind: 'montoPositivo', message: 'El monto debe ser mayor a cero.' }
      : undefined;
  });
  validate(p.monto, ({ value, valueOf }) => {
    const monto = value();
    const { nombre, montoMaximo } = valueOf(p.nivelPrestamo);
    return monto !== null && monto > montoMaximo
      ? { kind: 'montoMaximo', message: `El monto máximo para ${nombre} es ${formatoMoneda.format(montoMaximo)}.` }
      : undefined;
  });
  required(p.fechaEntrega);
});
