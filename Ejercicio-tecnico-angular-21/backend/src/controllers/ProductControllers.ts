import "reflect-metadata";
import {
  Param,
  Body,
  Get,
  Post,
  Put,
  Delete,
  JsonController,
  NotFoundError,
  BadRequestError,
} from "routing-controllers";
import { ProductDTO } from "../dto/Product";
import { MESSAGE_ERROR } from "../const/message-error.const";
import { ProductInterface } from "../interfaces/product.interface";

const MODULE_ID = Math.random().toString(36).slice(2, 7);
const products: ProductInterface[] = [];

console.log(`[ProductController module loaded] id=${MODULE_ID}`);

@JsonController("/products")
export class ProductController {
  private instanceId = Math.random().toString(36).slice(2, 7);

  constructor() {
    console.log(
      `[ProductController constructor] module=${MODULE_ID} instance=${this.instanceId}`
    );
  }

  @Get("")
  getAll() {
    console.log(
      `[GET /products] module=${MODULE_ID} instance=${this.instanceId} total=${products.length} ids=${JSON.stringify(
        products.map((p) => p.id)
      )}`
    );
    return {
      data: [...products],
    };
  }

  @Get("/verification/:id")
  verifyIdentifier(@Param("id") id: number | string) {
    return products.some((product) => product.id === id);
  }

  @Get("/:id")
  getOne(@Param("id") id: number | string) {
    const index = this.findIndex(id);

    if (index === -1) {
      throw new NotFoundError(MESSAGE_ERROR.NotFound);
    }
    return products.find((product) => product.id === id);
  }

  @Post("")
  createItem(@Body({ validate: true }) productItem: ProductDTO) {
    const index = this.findIndex(productItem.id);

    if (index !== -1) {
      throw new BadRequestError(MESSAGE_ERROR.DuplicateIdentifier);
    }

    products.push(productItem);
    console.log(
      `[POST /products] module=${MODULE_ID} instance=${this.instanceId} total=${products.length} ids=${JSON.stringify(
        products.map((p) => p.id)
      )}`
    );

    return {
      message: "Product added successfully",
      data: productItem,
    };
  }

  @Put("/:id")
  put(@Param("id") id: number | string, @Body() productItem: ProductInterface) {
    const index = this.findIndex(id);

    if (index === -1) {
      throw new NotFoundError(MESSAGE_ERROR.NotFound);
    }

    products[index] = {
      ...products[index],
      ...productItem,
    };
    return {
      message: "Product updated successfully",
      data: products[index],
    };
  }

  @Delete("/:id")
  remove(@Param("id") id: number | string) {
    const index = this.findIndex(id);

    if (index === -1) {
      throw new NotFoundError(MESSAGE_ERROR.NotFound);
    }

    const filtered = products.filter((product) => product.id !== id);
    products.length = 0;
    products.push(...filtered);

    return {
      message: "Product removed successfully",
    };
  }

  private findIndex(id: number | string) {
    return products.findIndex((product) => product.id === id);
  }
}