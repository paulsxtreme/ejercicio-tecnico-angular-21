import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Product, ProductResponseDto } from '../models/product.model';

import { HttpClient } from '@angular/common/http';
import { ProductDto } from '../models/product.dto';
import { ProductMapper } from '../mappers/product.mapper';

@Injectable({
  providedIn: 'root',
})
export class ProductApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3002/bp/products';

  /**
   * Obtiene todos los productos y mapea cada DTO al modelo Product.
   */
  getAll(): Observable<Product[]> {
    return this.http.get<ProductResponseDto>(this.apiUrl).pipe(
      map((response) =>
        response.data.map((dto) => ProductMapper.dtoToModel(dto))
      )
    );
  }

  /**
   * Obtiene un producto por ID y mapea su DTO al modelo Product.
   *
   * @param id Identificador del producto.
   */
  getById(id: string): Observable<Product> {
    return this.http
      .get<ProductDto>(`${this.apiUrl}/${id}`)
      .pipe(map((dto) => ProductMapper.dtoToModel(dto)));
  }

  /**
   * Convierte el modelo Product a ProductDto para enviarlo por POST
   * y mapea la respuesta DTO de vuelta a Product.
   *
   * @param product Modelo de producto a crear.
   */
  create(product: Product): Observable<Product> {
    const payload: ProductDto = ProductMapper.modelToDto(product);
    return this.http
      .post<ProductDto>(this.apiUrl, payload)
      .pipe(map((dto) => ProductMapper.dtoToModel(dto)));
  }

  /**
   * Convierte el modelo Product a ProductDto para enviarlo por PUT
   * y mapea la respuesta DTO de vuelta a Product.
   *
   * @param product Modelo de producto actualizado.
   */
  update(product: Product): Observable<Product> {
    const payload: ProductDto = ProductMapper.modelToDto(product);
    return this.http
      .put<ProductDto>(`${this.apiUrl}/${product.id}`, payload)
      .pipe(map((dto) => ProductMapper.dtoToModel(dto)));
  }

  /**
   * Elimina un producto por su ID.
   *
   * @param id Identificador del producto a eliminar.
   */
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}