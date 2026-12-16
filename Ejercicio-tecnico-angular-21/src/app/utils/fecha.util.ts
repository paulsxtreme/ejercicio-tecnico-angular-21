/**
 * Obtiene la fecha actual en zona horaria local con formato YYYY-MM-DD.
 *
 * @returns Cadena con la fecha local actual (ej. "2026-12-16").
 */
export function obtenerHoyLocalYYYYMMDD(): string {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

/**
 * Convierte una cadena YYYY-MM-DD en un objeto Date en UTC sin desfase de día.
 *
 * @param fechaStr Fecha en formato YYYY-MM-DD.
 * @returns Instancia Date en UTC correspondiente a esa fecha.
 */
export function parsearFechaYYYYMMDD(fechaStr: string): Date {
  const partes = fechaStr.split('-');
  const anio = Number(partes[0]);
  const mes = Number(partes[1]);
  const dia = Number(partes[2]);
  return new Date(Date.UTC(anio, mes - 1, dia));
}

/**
 * Normaliza un valor desconocido (string ISO o Date) al formato YYYY-MM-DD
 * requerido por controles HTML <input type="date">.
 *
 * @param valor Valor de fecha proveniente del DTO o del modelo.
 * @returns Fecha formateada como YYYY-MM-DD o cadena vacía si no es válida.
 */
export function formatearAInputDate(valor: unknown): string {
  if (!valor) {
    return '';
  }
  if (typeof valor === 'string') {
    const coincidencia = valor.match(/^(\d{4}-\d{2}-\d{2})/);
    if (coincidencia && coincidencia[1]) {
      return coincidencia[1];
    }
    const fechaParseada = new Date(valor);
    if (!Number.isNaN(fechaParseada.getTime())) {
      return fechaParseada.toISOString().split('T')[0];
    }
    return '';
  }
  if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
    return valor.toISOString().split('T')[0];
  }
  return '';
}

/**
 * Calcula la fecha exactamente un año posterior a la fecha de liberación dada.
 *
 * @param fechaLiberacion Fecha base en formato YYYY-MM-DD.
 * @returns Fecha de revisión en formato YYYY-MM-DD, o cadena vacía si el formato es inválido.
 */
export function calcularFechaRevisionAnioPosterior(fechaLiberacion: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaLiberacion)) {
    return '';
  }
  const partes = fechaLiberacion.split('-');
  const anio = Number(partes[0]);
  const mes = Number(partes[1]);
  const dia = Number(partes[2]);
  const fechaRevision = new Date(Date.UTC(anio + 1, mes - 1, dia));
  return fechaRevision.toISOString().split('T')[0];
}

/**
 * Verifica que la fecha de liberación tenga formato válido y sea igual o mayor a hoy.
 *
 * @param fechaLiberacion Fecha de liberación en formato YYYY-MM-DD.
 * @returns true si es igual o posterior a la fecha actual local.
 */
export function esFechaLiberacionValida(fechaLiberacion: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaLiberacion)) {
    return false;
  }
  return fechaLiberacion >= obtenerHoyLocalYYYYMMDD();
}

/**
 * Verifica que la fecha de revisión sea exactamente un año posterior
 * a la fecha de liberación (mismo mes y mismo día, año + 1).
 *
 * @param fechaLiberacion Fecha de liberación en formato YYYY-MM-DD.
 * @param fechaRevision Fecha de revisión en formato YYYY-MM-DD.
 * @returns true si la fecha de revisión cumple exactamente con +1 año.
 */
export function esFechaRevisionValida(
  fechaLiberacion: string,
  fechaRevision: string
): boolean {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(fechaLiberacion) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(fechaRevision)
  ) {
    return false;
  }
  const partesLib = fechaLiberacion.split('-');
  const partesRev = fechaRevision.split('-');

  return (
    Number(partesRev[0]) === Number(partesLib[0]) + 1 &&
    Number(partesRev[1]) === Number(partesLib[1]) &&
    Number(partesRev[2]) === Number(partesLib[2])
  );
}