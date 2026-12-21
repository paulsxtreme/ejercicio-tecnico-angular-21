import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { HttpErrorResponse } from '@angular/common/http';
import { Product } from '../../models/product.model';
import { ProductApiService } from '../../services/product-api.service';
import { ProductFormComponent } from './product-form.component';
import { TranslationService } from '../../i18n/translation.service';

describe('ProductFormComponent', () => {
  let fixture: ComponentFixture<ProductFormComponent>;
  let component: ProductFormComponent;

  const mockApiService = {
    getAll: jest.fn(),
    getById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };

  const mockRouter = {
    navigate: jest.fn(),
  };

  const mockTranslation = {
    obtener: jest.fn((key: string) => key),
  };

  const productoBase: Product = {
    id: 'prod-1',
    nombre: 'Tarjeta Crédito',
    description: 'Tarjeta de crédito internacional con beneficios',
    logo: 'assets-1.png',
    fechaLib: new Date(Date.UTC(2026, 11, 21)),
    fechaRev: new Date(Date.UTC(2027, 11, 21)),
  };

  function crearComponente(routeId?: string, getByIdResponse = of(productoBase)) {
    TestBed.resetTestingModule();

    mockApiService.getAll.mockReset().mockReturnValue(of([productoBase]));
    mockApiService.getById.mockReset().mockReturnValue(getByIdResponse);
    mockApiService.create.mockReset().mockReturnValue(of(productoBase));
    mockApiService.update.mockReset().mockReturnValue(of(productoBase));
    mockRouter.navigate.mockReset();
    mockTranslation.obtener.mockReset().mockImplementation((key: string) => key);

    TestBed.configureTestingModule({
      imports: [ProductFormComponent],
      providers: [
        { provide: ProductApiService, useValue: mockApiService },
        { provide: Router, useValue: mockRouter },
        { provide: TranslationService, useValue: mockTranslation },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap(routeId ? { id: routeId } : {}),
            },
          },
        },
      ],
    });

    fixture = TestBed.createComponent(ProductFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('debe inicializar en modo creación y cargar IDs existentes', () => {
    crearComponente();

    expect(component.isEditMode).toBe(false);
    expect(mockApiService.getAll).toHaveBeenCalledTimes(1);
    expect(component.listaIdsExistentes).toEqual(['prod-1']);
    expect(component.formData.fechaLib).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(component.formData.fechaRev).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('debe inicializar en modo edición y cargar el producto por ID', () => {
    crearComponente('prod-1');

    expect(component.isEditMode).toBe(true);
    expect(mockApiService.getById).toHaveBeenCalledWith('prod-1');
    expect(component.formData.id).toBe('prod-1');
    expect(component.formData.nombre).toBe('Tarjeta Crédito');
  });

  it('debe navegar a / y mostrar error si falla cargar producto en edición', () => {
    crearComponente(
      'inexistente',
      throwError(() => new Error('Not found'))
    );

    expect(component.errorMensaje).toBe('errorCargarProducto');
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
  });

  it('debe recalcular fechaRev a un año posterior al cambiar fechaLib', () => {
    crearComponente();

    component.onFechaLiberacionChange('2026-05-15');

    expect(component.formData.fechaLib).toBe('2026-05-15');
    expect(component.formData.fechaRev).toBe('2027-05-15');
  });

  it('debe conservar el id actual al reiniciarFormulario en modo edición', () => {
    crearComponente('prod-1');
    component.formData.nombre = 'Temporal';
    component.showErrors = true;
    component.errorMensaje = 'algún error';

    component.reiniciarFormulario();

    expect(component.isEditMode).toBe(true);
    expect(component.formData.id).toBe('prod-1');
    expect(component.formData.nombre).toBe('');
    expect(component.showErrors).toBe(false);
    expect(component.errorMensaje).toBe('');
  });

  it('debe bloquear creación si el ID ya existe', () => {
    crearComponente();
    component.formData = {
      id: 'prod-1',
      nombre: 'Producto Duplicado',
      description: 'Descripción válida para producto financiero',
      logo: 'assets-1.png',
      fechaLib: '2026-12-21',
      fechaRev: '2027-12-21',
    };

    component.guardarFormulario();

    expect(component.showErrors).toBe(true);
    expect(component.idExiste).toBe(true);
    expect(mockApiService.create).not.toHaveBeenCalled();
  });

  it('debe crear producto y navegar a / cuando el formulario es válido', () => {
    crearComponente();
    component.formData = {
      id: 'prod-nuevo',
      nombre: 'Cuenta Ahorro',
      description: 'Cuenta de ahorros con tasa competitiva',
      logo: 'assets-2.png',
      fechaLib: '2026-12-21',
      fechaRev: '2027-12-21',
    };

    component.guardarFormulario();

    expect(mockApiService.create).toHaveBeenCalledTimes(1);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
    expect(component.errorMensaje).toBe('');
  });

  it('debe actualizar producto en modo edición', () => {
    crearComponente('prod-1');
    component.formData = {
      ...component.formData,
      nombre: 'Tarjeta Actualizada',
      fechaLib: '2026-12-21',
      fechaRev: '2027-12-21',
    };

    component.guardarFormulario();

    expect(mockApiService.update).toHaveBeenCalledTimes(1);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
  });

  it('debe mostrar detalle 400 con errors cuando falla create', () => {
    crearComponente();
    mockApiService.create.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            error: {
              message: 'Invalid body',
              errors: ['name must be longer than or equal to 6 characters'],
            },
          })
      )
    );

    component.formData = {
      id: 'prod-err',
      nombre: 'Cuenta Ahorro',
      description: 'Cuenta de ahorros con tasa competitiva',
      logo: 'assets-2.png',
      fechaLib: '2026-12-21',
      fechaRev: '2027-12-21',
    };

    expect(component.showErrors).toBe(false);
    component.guardarFormulario();

    if (mockApiService.create.mock.calls.length === 0) {
      expect(component.showErrors).toBe(true);
    }

    expect(mockApiService.create).toHaveBeenCalledTimes(1);
    expect(component.errorMensaje).toContain('errorCrearProducto (400):');
    expect(component.errorMensaje).toContain('Invalid body');
    expect(mockRouter.navigate).not.toHaveBeenCalled();
  });

  it('debe mostrar código 404 cuando falla update', () => {
    crearComponente('prod-1');
    mockApiService.update.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 404, statusText: 'Not Found' }))
    );

    component.formData = {
      ...component.formData,
      fechaLib: '2026-12-21',
      fechaRev: '2027-12-21',
    };

    component.guardarFormulario();

    expect(mockApiService.update).toHaveBeenCalledTimes(1);
    expect(component.errorMensaje).toBe('errorActualizarProducto (404).');
    expect(mockRouter.navigate).not.toHaveBeenCalled();
  });

  it('debe navegar a / al ejecutar volver()', () => {
    crearComponente();

    component.volver();

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
  });
});