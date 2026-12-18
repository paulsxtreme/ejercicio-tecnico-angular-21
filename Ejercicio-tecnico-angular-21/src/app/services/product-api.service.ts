import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Product, ProductResponseDto } from '../models/product.model';

import { HttpClient } from '@angular/common/http';
import { ProductDto } from '../models/product.dto';
import { ProductMapper } from '../mappers/product.mapper';
import { extraerDtoDesdeRespuesta } from '../utils/producto-validacion.util';

export interface ProductMutationResponseDto {
  message?: string;
  data?: ProductDto;
}

@Injectable({
  providedIn: 'root',
})
export class ProductApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/bp/products';

  /**
   * Obtiene todos los productos y mapea cada DTO al modelo Product.
   */
  getAll(): Observable<Product[]> {
    return this.http.get<ProductResponseDto>(this.apiUrl).pipe(
      map((response) =>
        (response.data ?? []).map((dto) => ProductMapper.dtoToModel(dto))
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
      .get<ProductMutationResponseDto | ProductDto>(`${this.apiUrl}/${id}`)
      .pipe(
        map((respuesta) =>
          ProductMapper.dtoToModel(extraerDtoDesdeRespuesta(respuesta, id))
        )
      );
  }

  /**
   * Convierte el modelo Product a ProductDto para enviarlo por POST
   * y mapea la respuesta (directa o envuelta en { data }) a Product.
   *
   * @param product Modelo de producto a crear.
   */
  create(product: Product): Observable<Product> {
    const payload: ProductDto = ProductMapper.modelToDto(product);
    return this.http
      .post<ProductMutationResponseDto | ProductDto>(this.apiUrl, payload)
      .pipe(
        map((respuesta) =>
          ProductMapper.dtoToModel(
            extraerDtoDesdeRespuesta(respuesta, product.id)
          )
        )
      );
  }

  /**
   * Convierte el modelo Product a ProductDto para enviarlo por PUT
   * y mapea la respuesta (directa o envuelta en { data }) a Product.
   *
   * @param product Modelo de producto actualizado.
   */
  update(product: Product): Observable<Product> {
    const payload: ProductDto = ProductMapper.modelToDto(product);
    return this.http
      .put<ProductMutationResponseDto | ProductDto>(
        `${this.apiUrl}/${product.id}`,
        payload
      )
      .pipe(
        map((respuesta) =>
          ProductMapper.dtoToModel(
            extraerDtoDesdeRespuesta(respuesta, product.id)
          )
        )
      );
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