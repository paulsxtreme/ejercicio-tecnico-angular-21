import { Component, OnInit, computed, inject, signal } from "@angular/core";

import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Product } from "../../models/product.model";
import { ProductApiService } from "../../services/product-api.service";
import { Router } from "@angular/router";
import { TranslationService } from "../../i18n/translation.service";

@Component({
  selector: "app-product-table",
  imports: [CommonModule, FormsModule],
  templateUrl: "./product-table.component.html",
  styleUrl: "./product-table.component.css",
})
export class ProductTableComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly productApi = inject(ProductApiService);

  readonly anioActual = new Date().getFullYear();

  private readonly traduccion =
  inject(TranslationService);

protected readonly traducciones = this.traduccion;

  textoBusqueda = signal("");

  cantidadRegistros = signal(5);

  productos = signal<Product[]>([]);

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

  productoAEliminar: Product | null = null;
  mostrarModal: boolean = false;

  ngOnInit(): void {
    this.cargarProductos();
  }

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

  alCambiarTextoBusqueda(valor: string): void {
    this.textoBusqueda.set(valor);
  }

  alCambiarCantidadRegistros(valor: number): void {
    this.cantidadRegistros.set(Number(valor));
  }

  navegarAAgregar(): void {
    this.router.navigate(["/agregar"]);
  }

  navegarAEditar(id: string): void {
    this.router.navigate(["/editar", id]);
  }

  confirmarEliminacion(producto: Product): void {
    this.productoAEliminar = producto;
    this.mostrarModal = true;
  }

  cancelarEliminacion(): void {
    this.productoAEliminar = null;
    this.mostrarModal = false;
  }

  eliminarProducto(): void {
    if (this.productoAEliminar) {
      this.productApi.delete(this.productoAEliminar.id).subscribe(() => {
        this.cargarProductos();
        this.cancelarEliminacion();
      });
    }
  }
}
