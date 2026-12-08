import { AdminOnly } from '@common/decorators/auth.decorators';
import { CreateProductDto } from '@modules/products/dto/create-product.dto';
import { UpdateProductDto } from '@modules/products/dto/update-product.dto';
import { ProductStatus } from '@modules/products/entities/product.entity';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post, Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ProductResponseDto } from './dto/product-response.dto';
import { ProductsService } from './products.service';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
  ) {}

  @Post('create')
  @AdminOnly()
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Create a product' })
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @Body() body: CreateProductDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return await this.productsService.create(body, file);
  }

  @Patch(':id')
  @AdminOnly()
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Update a product' })
  @UseInterceptors(FileInterceptor('image'))
  async updateItem(
    @Param('id') id: string,
    @Body() body: UpdateProductDto,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<string> {
    return this.productsService.update(id, body, file);
  }

  @Delete(':id')
  @AdminOnly()
  @ApiOperation({ summary: 'Delete a product' })
  async deleteItem(@Param('id') id: string) {
    return this.productsService.delete(id);
  }

  @Get()
  @ApiOperation({ summary: 'List all products, optionally filtered by name' })
  @ApiQuery({ name: 'search', required: false, description: 'Case-insensitive partial match on product title' })
  async getAllItems(@Query('search') search?: string): Promise<ProductResponseDto[]> {
    return this.productsService.getAll(search);
  }

  @Get('unassigned')
  @ApiOperation({ summary: 'List products not assigned to a category' })
  async getAllUnassignedItems(): Promise<ProductResponseDto[]> {
    return this.productsService.getAllUnassigned();
  }

  @Get('statuses')
  @ApiOperation({ summary: 'List available product statuses' })
  async getStatuses(): Promise<any> {
    return [
      { value: ProductStatus.ACTIVE, label: 'Active' },
      { value: ProductStatus.INACTIVE, label: 'Inactive' },
      { value: ProductStatus.OUT_OF_STOCK, label: 'Out Of Stock' },
    ];
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a product by id' })
  async getItemById(@Param('id') id: string): Promise<ProductResponseDto> {
    return this.productsService.getById(id);
  }

  @Get(':id/recommendations')
  @ApiOperation({ summary: 'Get recommended products for a product' })
  async getRecommendations(
    @Param('id') id: string,
    @Query('limit') limit?: string
  ): Promise<ProductResponseDto[]> {
    return this.productsService.getRecommendedProducts(id, limit ? parseInt(limit, 10) : undefined);
  }
}
