import { ActivatedRoute, Router } from '@angular/router';
import { Component, OnInit, inject } from '@angular/core';
import {
  ModeloFormularioProducto,
  extraerDtoDesdeRespuesta,
  validarFormularioProducto,
} from '../../utils/producto-validacion.util';
import {
  calcularFechaRevisionAnioPosterior,
  esFechaLiberacionValida,
  esFechaRevisionValida,
  formatearAInputDate,
  obtenerHoyLocalYYYYMMDD,
  parsearFechaYYYYMMDD,
} from '../../utils/fecha.util';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Product } from '../../models/product.model';
import { ProductApiService } from '../../services/product-api.service';
import { ProductMapper } from '../../mappers/product.mapper';
import { TranslationService } from '../../i18n/translation.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.css',
})
export class ProductFormComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly apiService = inject(ProductApiService);
  private readonly traduccion = inject(TranslationService);

  protected readonly traducciones = this.traduccion;
  readonly anioActual = new Date().getFullYear();

  isEditMode = false;
  showErrors = false;
  idExiste = false;
  validacionFechaLiberacion = true;
  validacionFechaRevision = true;
  errorMensaje = '';

  listaIdsExistentes: string[] = [];
  formData: ModeloFormularioProducto = this.crearModeloVacio();

  /**
   * Inicializa el componente detectando por ruta si opera en modo creación
   * o edición y cargando los datos necesarios desde la API.
   */
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.cargarIdsExistentes();

    if (id) {
      this.isEditMode = true;
      this.cargarProductoParaEdicion(id);
    } else {
      this.isEditMode = false;
      this.reiniciarFormulario();
    }
  }

  /**
   * Actualiza la fecha de liberación y calcula automáticamente la fecha
   * de revisión exactamente un año después.
   *
   * @param nuevaFechaLib Nueva fecha de liberación en formato YYYY-MM-DD.
   */
  onFechaLiberacionChange(nuevaFechaLib: string): void {
    this.formData.fechaLib = nuevaFechaLib;
    const fechaRevisionCalculada = calcularFechaRevisionAnioPosterior(nuevaFechaLib);
    if (fechaRevisionCalculada) {
      this.formData.fechaRev = fechaRevisionCalculada;
    }
  }

  /**
   * Restablece los campos y estados de error del formulario según el modo activo.
   */
  reiniciarFormulario(): void {
    this.showErrors = false;
    this.idExiste = false;
    this.errorMensaje = '';
    this.validacionFechaLiberacion = true;
    this.validacionFechaRevision = true;

    if (this.isEditMode) {
      const idActual = this.formData.id;
      this.formData = this.crearModeloVacio();
      this.formData.id = idActual;
      return;
    }

    const hoyStr = obtenerHoyLocalYYYYMMDD();
    this.formData = {
      id: '',
      nombre: '',
      description: '',
      logo: '',
      fechaLib: hoyStr,
      fechaRev: calcularFechaRevisionAnioPosterior(hoyStr),
    };
  }

  /**
   * Valida todos los campos del formulario y ejecuta la creación o actualización
   * del producto financiero contra el backend.
   */
  guardarFormulario(): void {
    this.showErrors = true;
    this.errorMensaje = '';

    this.validacionFechaLiberacion = esFechaLiberacionValida(this.formData.fechaLib);
    this.validacionFechaRevision = esFechaRevisionValida(
      this.formData.fechaLib,
      this.formData.fechaRev
    );

    const resultado = validarFormularioProducto(
      this.formData,
      this.isEditMode,
      this.listaIdsExistentes,
      this.validacionFechaLiberacion,
      this.validacionFechaRevision
    );

    this.idExiste = resultado.idExiste;

    if (!resultado.esValido) {
      return;
    }

    const productoModelo: Product = {
      id: this.formData.id.trim(),
      nombre: this.formData.nombre.trim(),
      description: this.formData.description.trim(),
      logo: this.formData.logo.trim(),
      fechaLib: parsearFechaYYYYMMDD(this.formData.fechaLib),
      fechaRev: parsearFechaYYYYMMDD(this.formData.fechaRev),
    };

    const peticion$ = this.isEditMode
      ? this.apiService.update(productoModelo)
      : this.apiService.create(productoModelo);

    peticion$.subscribe({
      next: () => this.router.navigate(['/']),
      error: (error: unknown) => {
        this.errorMensaje = this.resolverErrorBackend(error);
      },
    });
  }

  /**
   * Navega de regreso al listado principal de productos.
   */
  volver(): void {
    this.router.navigate(['/']);
  }

  /**
   * Consulta el listado actual para conocer los IDs existentes y evitar duplicados.
   */
  private cargarIdsExistentes(): void {
    this.apiService.getAll().subscribe({
      next: (productos: Product[]) => {
        this.listaIdsExistentes = productos.map((p: Product) => p.id);
      },
      error: () => {
        this.listaIdsExistentes = [];
      },
    });
  }

  /**
   * Obtiene los datos del producto por ID y los carga en el formulario de edición.
   *
   * @param id Identificador del producto a editar.
   */
  private cargarProductoParaEdicion(id: string): void {
    this.apiService.getById(id).subscribe({
      next: (respuesta: unknown) => {
        const dto = extraerDtoDesdeRespuesta(respuesta, id);
        const modelo: Product = ProductMapper.dtoToModel(dto);

        this.formData = {
          id: modelo.id,
          nombre: modelo.nombre,
          description: modelo.description,
          logo: modelo.logo,
          fechaLib: formatearAInputDate(modelo.fechaLib),
          fechaRev: formatearAInputDate(modelo.fechaRev),
        };
      },
      error: () => {
        this.errorMensaje = this.traduccion.obtener('errorCargarProducto');
        this.router.navigate(['/']);
      },
    });
  }

  /**
   * Construye un mensaje de error legible a partir de la respuesta HTTP del BFF.
   */
  private resolverErrorBackend(error: unknown): string {
    const mensajeBase = this.isEditMode
      ? this.traduccion.obtener('errorActualizarProducto')
      : this.traduccion.obtener('errorCrearProducto');

    if (!(error instanceof HttpErrorResponse)) {
      return mensajeBase;
    }

    if (error.status === 400) {
      const detalle = this.extraerDetalleValidacion(error.error);
      return detalle
        ? `${mensajeBase} (400): ${detalle}`
        : `${mensajeBase} (400): Revisa los campos del formulario (el servicio puede exigir al menos 6 caracteres en el nombre).`;
    }

    if (error.status === 404) {
      return `${mensajeBase} (404).`;
    }

    return mensajeBase;
  }

  /**
   * Extrae mensaje y errores de validación si el cuerpo del error es un objeto.
   */
  private extraerDetalleValidacion(cuerpoError: unknown): string {
    if (typeof cuerpoError !== 'object' || cuerpoError === null) {
      return '';
    }

    const registro = cuerpoError as Record<string, unknown>;
    const mensaje = typeof registro['message'] === 'string' ? registro['message'] : '';
    const errors = registro['errors'];

    if (Array.isArray(errors) && errors.length > 0) {
      return `${mensaje} ${JSON.stringify(errors)}`.trim();
    }

    return mensaje;
  }

  /**
   * Crea una estructura vacía para inicializar el formulario.
   *
   * @returns Objeto ModeloFormularioProducto con cadenas vacías.
   */
  private crearModeloVacio(): ModeloFormularioProducto {
    return {
      id: '',
      nombre: '',
      description: '',
      logo: '',
      fechaLib: '',
      fechaRev: '',
    };
  }
}