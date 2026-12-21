import { AppComponent } from './app.component';
import { TestBed } from '@angular/core/testing';
import { TranslationService } from './i18n/translation.service';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';

describe('AppComponent', () => {
  const idiomaSignal = signal<'es' | 'en'>('es');

  const translationMock = {
    idioma: idiomaSignal,
    cambiarIdioma: jest.fn((lang: 'es' | 'en') => idiomaSignal.set(lang)),
    obtener: jest.fn((key: string) => key),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    idiomaSignal.set('es');

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        { provide: TranslationService, useValue: translationMock },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it("should have the 'tcs1' title", () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toBe('tcs-angular-21');
  });

  it('should render router-outlet', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('router-outlet')).not.toBeNull();
  });
});