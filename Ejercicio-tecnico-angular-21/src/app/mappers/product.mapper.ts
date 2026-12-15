import { Product } from '../models/product.model';
import { ProductDto } from '../models/product.dto';

export class ProductMapper {

  static dtoToModel(dto: ProductDto): Product {

    return {
      id: dto.id,
      nombre: dto.name,
      description: dto.description,
      logo: dto.logo,
      fechaLib: new Date(dto.date_release),
      fechaRev: new Date(dto.date_revision)
    };

  }

  static modelToDto(product: Product): ProductDto {

    return {
      id: product.id,
      name: product.nombre,
      description: product.description,
      logo: product.logo,
      date_release: product.fechaLib.toISOString().split('T')[0],
      date_revision: product.fechaRev.toISOString().split('T')[0]
    };

  }

}