import { Component, OnInit, computed, inject, signal } from "@angular/core";

import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Product } from "../../models/product.model";
import { ProductApiService } from "../../services/product-api.service";
import { Router } from "@angular/router";
import { TranslationService } from "../../i18n/translation.service";

/**
 * Componente encargado de mostrar, filtrar, paginar y administrar
 * el listado de productos financieros en una tabla.
 */
@Component({
  selector: "app-product-table",
  imports: [CommonModule, FormsModule],
  templateUrl: "./product-table.component.html",
  styleUrl: "./product-table.component.css",
})
export class ProductTableComponent implements OnInit {
  /** Servicio de enrutamiento para navegar entre vistas de listado, creación y edición. */
  private readonly router = inject(Router);

  /** Servicio HTTP encargado de consultar y eliminar productos en la API. */
  private readonly productApi = inject(ProductApiService);

  /** Año actual utilizado, por ejemplo, en el pie de página. */
  readonly anioActual = new Date().getFullYear();

  /** Servicio de traducción para obtener textos según el idioma activo. */
  private readonly traduccion = inject(TranslationService);

  /** Exposición protegida del servicio de traducción para usar en la plantilla. */
  protected readonly traducciones = this.traduccion;

  /** Texto ingresado en el buscador para filtrar productos. */
  textoBusqueda = signal("");

  /** Cantidad máxima de registros visibles en la tabla (tamaño de página/límite). */
  cantidadRegistros = signal(5);

  /** Lista completa de productos obtenida desde el backend. */
  productos = signal<Product[]>([]);

  /**
   * Lista derivada de productos filtrados por nombre o descripción
   * y recortada según `cantidadRegistros`.
   */
  readonly productosFiltrados = computed(() => {
    return this.productos()
      .filter(
        (producto: Product) =>
          producto.nombre
            .toLowerCase()
            .includes(this.textoBusqueda().toLowerCase()) ||
          producto.description
            .toLowerCase()
            .includes(this.textoBusqueda().toLowerCase()),
      )
      .slice(0, this.cantidadRegistros());
  });

  /** Producto seleccionado para confirmar su eliminación. */
  productoAEliminar: Product | null = null;

  /** Controla si el modal de confirmación de eliminación está visible. */
  mostrarModal: boolean = false;

  /**
   * Hook del ciclo de vida de Angular que carga los productos iniciales
   * al montarse el componente.
   */
  ngOnInit(): void {
    this.cargarProductos();
  }

  /**
   * Solicita todos los productos al servicio API y actualiza la señal `productos`.
   */
  cargarProductos(): void {
    this.productApi.getAll().subscribe({
      next: (productos: Product[]) => {
        this.productos.set(productos);
      },
      error: (error: Error) => {
        console.error(error);
      },
    });
  }

  /**
   * Actualiza el filtro de búsqueda cada vez que cambia el texto en el input.
   *
   * @param valor Nuevo texto de búsqueda ingresado por el usuario.
   */
  alCambiarTextoBusqueda(valor: string): void {
    this.textoBusqueda.set(valor);
  }

  /**
   * Actualiza la cantidad de registros a mostrar convirtiendo el valor a número.
   *
   * @param valor Cantidad seleccionada en el selector de registros.
   */
  alCambiarCantidadRegistros(valor: number): void {
    this.cantidadRegistros.set(Number(valor));
  }

  /**
   * Navega hacia la pantalla del formulario para crear un nuevo producto.
   */
  navegarAAgregar(): void {
    this.router.navigate(["/agregar"]);
  }

  /**
   * Navega hacia la pantalla de edición del producto indicado.
   *
   * @param id Identificador único del producto a editar.
   */
  navegarAEditar(id: string): void {
    this.router.navigate(["/editar", id]);
  }

  /**
   * Prepara la eliminación de un producto guardándolo como objetivo
   * y abriendo el modal de confirmación.
   *
   * @param producto Producto seleccionado para eliminar.
   */
  confirmarEliminacion(producto: Product): void {
    this.productoAEliminar = producto;
    this.mostrarModal = true;
  }

  /**
   * Cierra el modal de confirmación y limpia el producto pendiente de eliminación.
   */
  cancelarEliminacion(): void {
    this.productoAEliminar = null;
    this.mostrarModal = false;
  }

  /**
   * Ejecuta la eliminación del producto seleccionado en la API,
   * recarga el listado y cierra el modal al completarse.
   */
  eliminarProducto(): void {
    if (this.productoAEliminar) {
      this.productApi.delete(this.productoAEliminar.id).subscribe(() => {
        this.cargarProductos();
        this.cancelarEliminacion();
      });
    }
  }
}