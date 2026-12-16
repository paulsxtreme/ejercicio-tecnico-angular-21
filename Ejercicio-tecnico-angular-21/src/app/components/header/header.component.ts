import { Component, Input, inject } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { TranslationService } from '../../i18n/translation.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  @Input() title = '';

  private readonly traduccion = inject(TranslationService);
  readonly idiomaActual = this.traduccion.idioma;

  onCambiarIdioma(nuevoIdioma: string): void {
    if (nuevoIdioma === 'es' || nuevoIdioma === 'en') {
      this.traduccion.cambiarIdioma(nuevoIdioma);
    }
  }
}