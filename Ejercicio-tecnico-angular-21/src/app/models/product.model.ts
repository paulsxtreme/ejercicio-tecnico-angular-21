export interface Product {
    id: string;
    nombre: string;
    description: string;
    logo: string;
    fechaLib: Date;
    fechaRev: Date;
}

// product-response.dto.ts

import { ProductDto } from './product.dto';

export interface ProductResponseDto {
  data: ProductDto[];
}