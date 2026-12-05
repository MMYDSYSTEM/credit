export const formatoMoneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

export const formatoFecha = new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' });

export const formatoDia = new Intl.DateTimeFormat('es-MX', { weekday: 'long' });
