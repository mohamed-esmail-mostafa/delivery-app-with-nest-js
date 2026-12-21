
import {
  BadRequestException,
  Get,
  Injectable,
  NotFoundException,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { Product } from 'src/generated/prisma/client';

import { PrismaService } from 'src/prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductAttributeDto } from './dto/product-attribute.dto';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';

import { generateSlug } from 'src/lib/slug';
import { paginate } from 'src/lib/paginate';
import { success } from 'better-auth';
import { AllowAnonymous } from 'node_modules/@thallesp/nestjs-better-auth/dist';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) { }

  // =======================================================
  // Product Include
  // =======================================================

  private readonly productInclude = {
    productAttributes: {
      include: {
        attribute: true,
      },
    },
    attributeValues: true,
    category: true,
    storeCategory: true,
  };

  // =======================================================
  // Helper Functions
  // =======================================================

  private formatProduct(product: any) {
    const {
      productAttributes,
      attributeValues,
      ...productData
    } = product;

    return {
      ...productData,

      attributes: productAttributes.map((item: any) => ({
        ...item.attribute,

        values: attributeValues
          .filter(
            (value: any) =>
              value.attributeId === item.attributeId,
          )
          .map(
            ({
              attributeId,
              productId,
              ...value
            }: any) => value,
          ),
      })),
    };
  }

  private formatProducts(products: any[]) {
    return products.map((product) =>
      this.formatProduct(product),
    );
  }

  private async syncAttributes(
    tx: any,
    productId: number,
    attributes: ProductAttributeDto[],
  ) {
    for (const item of attributes) {
      // Create product-attribute relation
      await tx.productAttribute.create({
        data: {
          productId,
          attributeId: item.attributeId,
        },
      });

      // Create attribute values
      if (item.values?.length) {
        await tx.attributeValue.createMany({
          data: item.values.map((value) => ({
            productId,
            attributeId: item.attributeId,
            value: value.value,
            price: value.price ?? 0,
          })),
        });
      }
    }
  }

  private async getStoreCategory(
    tx: any,
    storeCategoryId: number,
    storeId: number,
  ) {
    const storeCategory = await tx.storeCategory.findFirst({
      where: {
        id: storeCategoryId,
        storeId,
      },
    });

    if (!storeCategory) {
      throw new NotFoundException('Store category not found');
    }

    return storeCategory;
  }

  // =======================================================
  // Create Product
  // =======================================================

  async create(dto: CreateProductDto) {
    const { attributes, ...productData } = dto;

    return this.prisma.$transaction(async (tx) => {
      const storeCategory = await this.getStoreCategory(
        tx,
        dto.storeCategoryId,
        dto.storeId,
      );

      const product = await tx.product.create({
        data: {
          ...productData,
          slug: generateSlug(productData.name),
          categoryId: storeCategory.categoryId,
        },
      });

      if (attributes?.length) {
        await this.syncAttributes(
          tx,
          product.id,
          attributes,
        );
      }

      const createdProduct = await tx.product.findUniqueOrThrow({
        where: { id: product.id },
        include: this.productInclude,
      });

      return {
        success: true,
        data: this.formatProduct(createdProduct)
      }
    });
  }

  // =======================================================
  // Find All Products
  // =======================================================

  async findAll(query: PaginationQueryDto) {
    const { page, limit } = query;
    const search = query.search?.trim();

    const where = search
      ? {
        OR: [
          { name: { contains: search } },
          { slug: { contains: search } },
          { description: { contains: search } },
        ],
      }
      : {};

    const result = await paginate(
      { page, limit },

      (args) =>
        this.prisma.product.findMany({
          ...args,
          where,
          include: this.productInclude,
          orderBy: {
            createdAt: 'desc',
          },
        }),

      () => this.prisma.product.count({ where }),
    );

    return {
      ...result,
      data: this.formatProducts(result.data),
    };
  }

  // =======================================================
  // Find Products By Store
  // =======================================================

  async findByStore(
    storeId: number,
    query: PaginationQueryDto,
  ) {
    const { page, limit } = query;
    const search = query.search?.trim();

    const where = {
      storeId,

      ...(search && {
        OR: [
          { name: { contains: search } },
          { slug: { contains: search } },
          { description: { contains: search } },
        ],
      }),
    };

    const result = await paginate(
      { page, limit },

      (args) =>
        this.prisma.product.findMany({
          ...args,
          where,
          include: this.productInclude,
          orderBy: {
            createdAt: 'desc',
          },
        }),

      () => this.prisma.product.count({ where }),
    );

    return {
      ...result,
      data: this.formatProducts(result.data),
    };
  }

  // =======================================================
  // Find One Product
  // =======================================================

  async findOne(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: this.productInclude,
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return {
      success: true,
      data: this.formatProduct(product)
    };
  }

  // =======================================================
  // Update Product
  // =======================================================

  async update(id: number, dto: UpdateProductDto) {
    const {
      attributes,
      categoryId,
      ...productData
    } = dto;

    return this.prisma.$transaction(async (tx) => {
      // Find existing product
      const existingProduct = await tx.product.findUnique({
        where: { id },
      });

      if (!existingProduct) {
        throw new NotFoundException('Product not found');
      }

      // Validate store category
      const storeCategory = await this.getStoreCategory(
        tx,
        productData.storeCategoryId ??
        existingProduct.storeCategoryId,
        productData.storeId ??
        existingProduct.storeId,
      );

      // Update product data
      await tx.product.update({
        where: { id },

        data: {
          ...productData,

          ...(productData.name && {
            slug: generateSlug(productData.name),
          }),

          categoryId: storeCategory.categoryId,
        },
      });

      // Replace attributes only when provided
      if (attributes !== undefined) {
        await tx.attributeValue.deleteMany({
          where: { productId: id },
        });

        await tx.productAttribute.deleteMany({
          where: { productId: id },
        });

        if (attributes.length) {
          await this.syncAttributes(
            tx,
            id,
            attributes,
          );
        }
      }

      const updatedProduct = await tx.product.findUniqueOrThrow({
        where: { id },
        include: this.productInclude,
      });

      return this.formatProduct(updatedProduct);
    });
  }

  // =======================================================
  // Delete Product
  // =======================================================

  async remove(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.prisma.product.delete({
      where: { id },
    });

    return {
      message: 'Product deleted successfully',
    };
  }

  // =======================================================
  // Toggle Product Status
  // =======================================================

  private async toggleField(
    id: number,
    field: 'isActive' | 'isFeatured' | 'isAvailable',
  ) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        [field]: !product[field],
      },
    });
  }

  async toggleActive(id: number) {
    return this.toggleField(id, 'isActive');
  }

  async toggleFeatured(id: number) {
    return this.toggleField(id, 'isFeatured');
  }

  async toggleAvailable(id: number) {
    return this.toggleField(id, 'isAvailable');
  }





  // =======================================================
  // Find Products By Place
  // =======================================================

  async findByPlace(
    placeId: number,
    query: PaginationQueryDto,
    storeTypeId?: number,
  ) {
    const { page, limit } = query;
    const search = query.search?.trim();

    if (
      storeTypeId !== undefined &&
      (!Number.isInteger(storeTypeId) || storeTypeId < 1)
    ) {
      throw new BadRequestException('Invalid storeTypeId');
    }

    const where = {
      store: {
        is: {
          placeId,
          ...(storeTypeId !== undefined && {
            storeTypeId,
          }),
        },
      },

      ...(search && {
        OR: [
          { name: { contains: search } },
          { slug: { contains: search } },
          { description: { contains: search } },
        ],
      }),
    };

    const result = await paginate(
      { page, limit },

      (args) =>
        this.prisma.product.findMany({
          ...args,
          where,
          include: this.productInclude,
          orderBy: {
            createdAt: 'desc',
          },
        }),

      () => this.prisma.product.count({ where }),
    );

    return {
      success: true,
      ...result,
      data: this.formatProducts(result.data),
    };
  }




  // Store Bulk products

// async bulkCreate(products: CreateProductDto[]) {
//   if (!products?.length) {
//     throw new BadRequestException('Products list cannot be empty');
//   }

//   const createdProducts = await this.prisma.$transaction(
//     async (tx) => {
//       const results: Product[] = [];

//       for (const item of products) {
//         const {
//           attributes = [],
//           name,
//           storeId,
//           storeCategoryId,
//           ...productData
//         } = item;

//         // 1. Validate store category
//         const storeCategory = await tx.storeCategory.findFirst({
//           where: {
//             id: storeCategoryId,
//             storeId,
//           },
//         });

//         if (!storeCategory) {
//           throw new BadRequestException(
//             `Invalid category for product: ${name}`,
//           );
//         }

//         // 2. Create product
//         const product = await tx.product.create({
//           data: {
//             ...productData,
//             name,
//             storeId,
//             storeCategoryId,
//             categoryId: storeCategory.categoryId,
//             slug: generateSlug(name),
//           },
//         });

//         // 3. Attach attributes and save their values
//         for (const attribute of attributes) {
//           await tx.productAttribute.create({
//             data: {
//               productId: product.id,
//               attributeId: attribute.attributeId,
//             },
//           });

//           if (attribute.values?.length) {
//             await tx.attributeValue.createMany({
//               data: attribute.values.map((value) => ({
//                 productId: product.id,
//                 attributeId: attribute.attributeId,
//                 value: value.value,
//                 price: value.price ?? 0,
//               })),
//             });
//           }
//         }

//         results.push(product);
//       }

//       return results;
//     },
//   );

//   return {
//     success: true,
//     message: 'Products created successfully',
//     count: createdProducts.length,
//     data: createdProducts,
//   };
// }





async bulkCreate(products: CreateProductDto[]) {
  if (!products?.length) {
    throw new BadRequestException('Products list cannot be empty');
  }

  const createdProducts = await this.prisma.$transaction(
    async (tx) => {
      // 1. Fetch all categories in one query
      const categoryIds = [
        ...new Set(products.map((item) => item.storeCategoryId)),
      ];

      const storeIds = [
        ...new Set(products.map((item) => item.storeId)),
      ];

      const categories = await tx.storeCategory.findMany({
        where: {
          id: { in: categoryIds },
          storeId: { in: storeIds },
        },
      });

      // Match category with its exact store
      const categoryMap = new Map(
        categories.map((category) => [
          `${category.storeId}:${category.id}`,
          category,
        ]),
      );

      // Validate all products before creating anything
      for (const item of products) {
        const category = categoryMap.get(
          `${item.storeId}:${item.storeCategoryId}`,
        );

        if (!category) {
          throw new BadRequestException(
            `Invalid category for product: ${item.name}`,
          );
        }
      }

      const results: Product[] = [];

      // const productAttributes = [];
      // const attributeValues = [];

      const productAttributes: {
  productId: number;
  attributeId: number;
}[] = [];

const attributeValues: {
  productId: number;
  attributeId: number;
  value: string;
  price: number;
}[] = [];

      // 2. Create products and collect related data
      for (const item of products) {
        const {
          attributes = [],
          name,
          storeId,
          storeCategoryId,
          ...productData
        } = item;

        const category = categoryMap.get(
          `${storeId}:${storeCategoryId}`,
        )!;

        const product = await tx.product.create({
          data: {
            ...productData,
            name,
            storeId,
            storeCategoryId,
            categoryId: category.categoryId,
            slug: generateSlug(name),
          },
        });

        results.push(product);

        // Remove duplicate attribute IDs per product
        const uniqueAttributes = [
          ...new Map(
            attributes.map((attribute) => [
              attribute.attributeId,
              attribute,
            ]),
          ).values(),
        ];

        for (const attribute of uniqueAttributes) {
          productAttributes.push({
            productId: product.id,
            attributeId: attribute.attributeId,
          });

          if (attribute.values?.length) {
            for (const value of attribute.values) {
              attributeValues.push({
                productId: product.id,
                attributeId: attribute.attributeId,
                value: value.value,
                price: value.price ?? 0,
              });
            }
          }
        }
      }

      // 3. Bulk insert product attributes
      if (productAttributes.length) {
        await tx.productAttribute.createMany({
          data: productAttributes,
        });
      }

      // 4. Bulk insert attribute values
      if (attributeValues.length) {
        await tx.attributeValue.createMany({
          data: attributeValues,
        });
      }

      return results;
    },
    {
      maxWait: 10000,
      timeout: 30000,
    },
  );

  return {
    success: true,
    message: 'Products created successfully',
    count: createdProducts.length,
    data: createdProducts,
  };
}




}
