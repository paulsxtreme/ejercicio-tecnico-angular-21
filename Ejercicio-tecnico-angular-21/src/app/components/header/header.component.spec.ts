import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HeaderComponent } from './header.component';
import { TranslationService } from '../../i18n/translation.service';
import { signal } from '@angular/core';

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>;
  let component: HeaderComponent;

  const idiomaSignal = signal<'es' | 'en'>('es');

  const translationMock = {
    idioma: idiomaSignal,
    cambiarIdioma: jest.fn((nuevoIdioma: 'es' | 'en') => {
      idiomaSignal.set(nuevoIdioma);
    }),
    obtener: jest.fn((clave: string) => clave),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    idiomaSignal.set('es');

    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [
        { provide: TranslationService, useValue: translationMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crear el componente y exponer el idioma actual', () => {
    expect(component).toBeTruthy();
    expect(component.idiomaActual()).toBe('es');
  });

  it('debe renderizar el logo y el selector de idioma con sus opciones', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const logo = compiled.querySelector('img.logo') as HTMLImageElement | null;
    const select = compiled.querySelector('select#idioma') as HTMLSelectElement | null;

    expect(logo).not.toBeNull();
    expect(logo?.getAttribute('alt')).toBe('Logo de banco de pichincha');
    expect(select).not.toBeNull();
    expect(compiled.textContent).toContain('Traducir:');
    expect(compiled.textContent).toContain('Español');
    expect(compiled.textContent).toContain('Inglés');
  });

  it('debe aceptar el input title sin romper el encabezado', () => {
    component.title = 'Productos Financieros';
    fixture.detectChanges();

    expect(component.title).toBe('Productos Financieros');
    expect((fixture.nativeElement as HTMLElement).querySelector('select#idioma')).not.toBeNull();
  });

  it('debe cambiar el idioma cuando el valor es es o en', () => {
    component.onCambiarIdioma('en');
    expect(translationMock.cambiarIdioma).toHaveBeenCalledWith('en');
    expect(component.idiomaActual()).toBe('en');

    component.onCambiarIdioma('es');
    expect(translationMock.cambiarIdioma).toHaveBeenCalledWith('es');
    expect(component.idiomaActual()).toBe('es');
  });

  it('debe actualizar el idioma al cambiar el select en el DOM', () => {
    const select = (fixture.nativeElement as HTMLElement).querySelector(
      'select#idioma'
    ) as HTMLSelectElement;

    select.value = 'en';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(translationMock.cambiarIdioma).toHaveBeenCalledWith('en');
    expect(component.idiomaActual()).toBe('en');
  });

  it('debe ignorar valores de idioma no soportados', () => {
    component.onCambiarIdioma('fr');
    component.onCambiarIdioma('');

    expect(translationMock.cambiarIdioma).not.toHaveBeenCalled();
    expect(component.idiomaActual()).toBe('es');
  });
});