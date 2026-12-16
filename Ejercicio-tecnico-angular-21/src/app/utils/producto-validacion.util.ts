import { ProductDto } from '../models/product.dto';
import { formatearAInputDate } from './fecha.util';

export interface ModeloFormularioProducto {
  id: string;
  nombre: string;
  description: string;
  logo: string;
  fechaLib: string;
  fechaRev: string;
}

export interface ResultadoValidacionProducto {
  esValido: boolean;
  idValido: boolean;
  idExiste: boolean;
  nombreValido: boolean;
  descripcionValida: boolean;
  logoValido: boolean;
  fechaLiberacionValida: boolean;
  fechaRevisionValida: boolean;
}

/**
 * Valida la longitud de un texto recortando espacios al inicio y al final.
 *
 * @param valor Texto a evaluar.
 * @param minimo Cantidad mínima de caracteres permitidos.
 * @param maximo Cantidad máxima de caracteres permitidos.
 * @returns true si la longitud está dentro del rango permitido.
 */
export function validarLongitudTexto(
  valor: string,
  minimo: number,
  maximo: number
): boolean {
  const longitud = valor.trim().length;
  return longitud >= minimo && longitud <= maximo;
}

/**
 * Valida todas las reglas de negocio del formulario de creación o edición de producto.
 *
 * @param datos Valores actuales del formulario.
 * @param esModoEdicion Indica si se está editando (omite validación de ID duplicado).
 * @param idsExistentes Lista de IDs registrados en el sistema.
 * @param fechaLiberacionValida Resultado de validación de fecha de liberación.
 * @param fechaRevisionValida Resultado de validación de fecha de revisión.
 * @returns Objeto detallado con el estado de cada regla y el resultado global.
 */
export function validarFormularioProducto(
  datos: ModeloFormularioProducto,
  esModoEdicion: boolean,
  idsExistentes: string[],
  fechaLiberacionValida: boolean,
  fechaRevisionValida: boolean
): ResultadoValidacionProducto {
  const idValido = validarLongitudTexto(datos.id, 3, 10);
  const idExiste = !esModoEdicion && idsExistentes.includes(datos.id.trim());
  const nombreValido = validarLongitudTexto(datos.nombre, 5, 100);
  const descripcionValida = validarLongitudTexto(datos.description, 10, 200);
  const logoValido = datos.logo.trim().length > 0;

  const esValido =
    idValido &&
    !idExiste &&
    nombreValido &&
    descripcionValida &&
    logoValido &&
    fechaLiberacionValida &&
    fechaRevisionValida;

  return {
    esValido,
    idValido,
    idExiste,
    nombreValido,
    descripcionValida,
    logoValido,
    fechaLiberacionValida,
    fechaRevisionValida,
  };
}

/**
 * Extrae y normaliza un ProductDto desde una respuesta desconocida del backend
 * (soporta respuesta directa o envuelta en { data: ... }) sin usar aserciones de tipo.
 *
 * @param respuesta Respuesta cruda recibida desde ProductApiService.
 * @param idRespaldo ID obtenido desde la ruta por si el objeto no lo incluye.
 * @returns Instancia normalizada de ProductDto.
 */
export function extraerDtoDesdeRespuesta(
  respuesta: unknown,
  idRespaldo: string
): ProductDto {
  const origen = obtenerRegistroInterno(respuesta);

  const id = leerTexto(origen, 'id') || idRespaldo;
  const name = leerTexto(origen, 'name') || leerTexto(origen, 'nombre');
  const description = leerTexto(origen, 'description');
  const logo = leerTexto(origen, 'logo');
  const date_release = formatearAInputDate(origen['date_release'] ?? origen['fechaLib']);
  const date_revision = formatearAInputDate(origen['date_revision'] ?? origen['fechaRev']);

  return {
    id,
    name,
    description,
    logo,
    date_release,
    date_revision,
  };
}

/**
 * Convierte un valor unknown en un diccionario clave-valor seguro,
 * desempaquetando la propiedad 'data' si existe.
 *
 * @param valor Valor desconocido a inspeccionar.
 * @returns Diccionario Record<string, unknown>.
 */
function obtenerRegistroInterno(valor: unknown): Record<string, unknown> {
  if (typeof valor !== 'object' || valor === null) {
    return {};
  }

  const principal: Record<string, unknown> = {};
  for (const [clave, contenido] of Object.entries(valor)) {
    principal[clave] = contenido;
  }

  const dataInterna = principal['data'];
  if (typeof dataInterna === 'object' && dataInterna !== null) {
    const interno: Record<string, unknown> = {};
    for (const [clave, contenido] of Object.entries(dataInterna)) {
      interno[clave] = contenido;
    }
    return interno;
  }

  return principal;
}

/**
 * Lee una propiedad de tipo string o number de un diccionario de forma segura.
 *
 * @param objeto Diccionario fuente.
 * @param clave Nombre de la propiedad a leer.
 * @returns Cadena extraída o cadena vacía si no existe.
 */
function leerTexto(objeto: Record<string, unknown>, clave: string): string {
  const valor = objeto[clave];
  if (typeof valor === 'string') {
    return valor;
  }
  if (typeof valor === 'number') {
    return String(valor);
  }
  return '';
}