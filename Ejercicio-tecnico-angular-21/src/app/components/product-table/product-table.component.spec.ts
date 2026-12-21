import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { Product } from '../../models/product.model';
import { ProductApiService } from '../../services/product-api.service';
import { ProductTableComponent } from './product-table.component';
import { Router } from '@angular/router';
import { TranslationService } from '../../i18n/translation.service';

describe('ProductTableComponent', () => {
  let fixture: ComponentFixture<ProductTableComponent>;
  let component: ProductTableComponent;

  const mockProductos: Product[] = [
    {
      id: 'prod-1',
      nombre: 'Tarjeta Crédito',
      description: 'Producto rotativo internacional',
    } as Product,
    {
      id: 'prod-2',
      nombre: 'Cuenta Ahorros',
      description: 'Cuenta digital sin mantenimiento',
    } as Product,
    {
      id: 'prod-3',
      nombre: 'Crédito Vehicular',
      description: 'Financiamiento para auto nuevo',
    } as Product,
  ];

  const productApiMock = {
    getAll: jest.fn(),
    delete: jest.fn(),
  };

  const routerMock = {
    navigate: jest.fn(),
  };

  const translationMock = {
    obtener: jest.fn((clave: string) => clave),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    productApiMock.getAll.mockReturnValue(of(mockProductos));
    productApiMock.delete.mockReturnValue(of(void 0));

    await TestBed.configureTestingModule({
      imports: [ProductTableComponent],
      providers: [
        { provide: ProductApiService, useValue: productApiMock },
        { provide: Router, useValue: routerMock },
        { provide: TranslationService, useValue: translationMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crear el componente y cargar los productos iniciales', () => {
    expect(component).toBeTruthy();
    expect(productApiMock.getAll).toHaveBeenCalledTimes(1);
    expect(component.productos()).toEqual(mockProductos);
    expect(component.anioActual).toBe(new Date().getFullYear());
  });

  it('debe registrar error en consola si falla cargarProductos', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const error = new Error('Error de red');
    productApiMock.getAll.mockReturnValueOnce(throwError(() => error));

    component.cargarProductos();

    expect(errorSpy).toHaveBeenCalledWith(error);
    errorSpy.mockRestore();
  });

  it('debe filtrar productos por nombre o descripción sin distinguir mayúsculas', () => {
    component.alCambiarTextoBusqueda('digital');
    expect(component.productosFiltrados().map((p) => p.id)).toEqual(['prod-2']);

    component.alCambiarTextoBusqueda('TARJETA');
    expect(component.productosFiltrados().map((p) => p.id)).toEqual(['prod-1']);
  });

  it('debe limitar la cantidad de registros visibles al cambiar el tamaño', () => {
    component.alCambiarCantidadRegistros(2);

    expect(component.cantidadRegistros()).toBe(2);
    expect(component.productosFiltrados()).toHaveLength(2);
  });

  it('debe navegar a agregar y a editar con el id correspondiente', () => {
    component.navegarAAgregar();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/agregar']);

    component.navegarAEditar('prod-2');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/editar', 'prod-2']);
  });

  it('debe abrir y cancelar el modal de confirmación de eliminación', () => {
    component.confirmarEliminacion(mockProductos[0]);
    expect(component.mostrarModal).toBe(true);
    expect(component.productoAEliminar).toEqual(mockProductos[0]);

    component.cancelarEliminacion();
    expect(component.mostrarModal).toBe(false);
    expect(component.productoAEliminar).toBeNull();
  });

  it('no debe llamar a delete si no hay producto seleccionado', () => {
    component.productoAEliminar = null;

    component.eliminarProducto();

    expect(productApiMock.delete).not.toHaveBeenCalled();
  });

  it('debe eliminar el producto seleccionado, recargar lista y cerrar el modal', () => {
    const productosActualizados = [mockProductos[1], mockProductos[2]];
    productApiMock.getAll.mockReturnValueOnce(of(productosActualizados));

    component.confirmarEliminacion(mockProductos[0]);
    component.eliminarProducto();

    expect(productApiMock.delete).toHaveBeenCalledWith('prod-1');
    expect(productApiMock.getAll).toHaveBeenCalledTimes(2);
    expect(component.productos()).toEqual(productosActualizados);
    expect(component.mostrarModal).toBe(false);
    expect(component.productoAEliminar).toBeNull();
  });
});