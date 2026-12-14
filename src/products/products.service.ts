import { ConflictException, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { Product } from './entities/product.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { QueryProductDto } from './dto/query-product.dto.js';
import { ProductResponseDto } from './dto/product-response.dto.js';
import { ResourceNotFoundException } from '../common/exceptions/resource-not-found.exception.js';

@Injectable()
export class ProductsService {
  private products: Product[] = [
    {
      id: 1,
      name: 'Laptop',
      slug: 'laptop',
      price: 15000000,
      stock: 10,
      description: 'Laptop gaming',
      category: 'electronics',
      createdAt: new Date(),
    },
  ];
  private nextId = 2;

  private toResponse<T extends Product | Product[]>(
    data: T,
  ): T extends Product[] ? ProductResponseDto[] : ProductResponseDto {
    return plainToInstance(ProductResponseDto, data, {
      excludeExtraneousValues: true,
    }) as never;
  }

  private findEntity(id: number): Product {
    const product = this.products.find((p) => p.id === id);
    if (!product) throw new ResourceNotFoundException('Product', id);
    return product;
  }

  private assertSlugAvailable(slug: string, ignoreId?: number) {
    const taken = this.products.some((p) => p.slug === slug && p.id !== ignoreId);
    if (taken) throw new ConflictException(`Slug '${slug}' sudah digunakan`);
  }

  async findAll(query: QueryProductDto = {}): Promise<ProductResponseDto[]> {
    const { category, minPrice, maxPrice } = query;
    const filtered = this.products.filter(
      (p) =>
        (category === undefined ||
          p.category?.toLowerCase() === category.toLowerCase()) &&
        (minPrice === undefined || p.price >= minPrice) &&
        (maxPrice === undefined || p.price <= maxPrice),
    );
    return this.toResponse(filtered);
  }

  async findOne(id: number): Promise<ProductResponseDto> {
    return this.toResponse(this.findEntity(id));
  }

  async create(dto: CreateProductDto): Promise<ProductResponseDto> {
    this.assertSlugAvailable(dto.slug);
    const product: Product = {
      id: this.nextId++,
      ...dto,
      createdAt: new Date(),
    };
    this.products.push(product);
    return this.toResponse(product);
  }

  async update(id: number, dto: UpdateProductDto): Promise<ProductResponseDto> {
    const product = this.findEntity(id);
    if (dto.slug !== undefined) this.assertSlugAvailable(dto.slug, id);
    Object.assign(product, dto);
    return this.toResponse(product);
  }

  async remove(id: number): Promise<void> {
    const product = this.findEntity(id);
    this.products = this.products.filter((p) => p.id !== product.id);
  }
}
