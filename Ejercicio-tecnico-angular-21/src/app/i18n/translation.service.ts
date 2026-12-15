import { Injectable, signal } from '@angular/core';

import { EN } from './en';
import { ES } from './es';

@Injectable({
  providedIn: 'root'
})
export class TranslationService {

  idioma = signal<'es' | 'en'>('es');

  readonly traducciones = {
    es: ES,
    en: EN
  };

  obtener(clave: keyof typeof ES): string {
    return this.traducciones[this.idioma()][clave];
  }

  cambiarIdioma(idioma: 'es' | 'en'): void {
    this.idioma.set(idioma);
  }
}