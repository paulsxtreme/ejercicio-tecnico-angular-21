import { ProductFormComponent } from './components/products-form/product-form.component';
import { ProductTableComponent } from './components/product-table/product-table.component';
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    component: ProductTableComponent,
  },
  {
    path: 'agregar',
    component: ProductFormComponent,
  },
  {
    path: 'editar/:id',
    component: ProductFormComponent,
  },
];