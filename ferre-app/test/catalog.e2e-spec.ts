import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
// eslint-disable-next-line @typescript-eslint/no-require-imports
import request = require('supertest');
import { In } from 'typeorm';
import { AppModule } from '../src/app.module';
import { Article } from '../src/entities/article.entity';
import { Category } from '../src/entities/category.entity';
import { StockMovement } from '../src/entities/stock-movement.entity';
import {
  AuthFixture,
  cleanupAuth,
  prepareAuth,
} from './helpers/admin-auth.helper';

describe('Catalog and stock (e2e)', () => {
  let app: INestApplication;
  let auth: AuthFixture;
  let rootCategoryId: string;
  let childCategoryId: string;
  let articleId: string;

  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const rootCategoryName = `Herramientas ${suffix}`;
  const childCategoryName = `Manuales ${suffix}`;
  const sku = `HAM-${suffix}`.toUpperCase();
  const articleName = `Martillo ${suffix}`;

  const publicRequest = () => request(app.getHttpServer());

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    auth = await prepareAuth(app);
  });

  afterAll(async () => {
    if (auth) {
      const { dataSource } = auth;
      if (articleId) {
        await dataSource
          .getRepository(StockMovement)
          .delete({ articleId });
        await dataSource.getRepository(Article).delete({ id: articleId });
      }
      const categoryIds = [childCategoryId, rootCategoryId].filter(Boolean);
      if (categoryIds.length > 0) {
        await dataSource
          .getRepository(Category)
          .delete({ id: In(categoryIds) });
      }
      await cleanupAuth(auth);
    }
    await app.close();
  });

  const adminRequest = () => request(app.getHttpServer());
  const userRequest = () => request(app.getHttpServer());

  it('should reject requests without a token', async () => {
    await publicRequest().get('/category').expect(401);
  });

  it('should forbid writes for the User role', async () => {
    await userRequest()
      .post('/category')
      .set('Authorization', `Bearer ${auth.userToken}`)
      .send({ name: `Forbidden ${suffix}` })
      .expect(403);

    await userRequest()
      .post('/article')
      .set('Authorization', `Bearer ${auth.userToken}`)
      .send({ name: `Forbidden ${suffix}` })
      .expect(403);

    await userRequest()
      .post('/stock-movement')
      .set('Authorization', `Bearer ${auth.userToken}`)
      .send({ type: 'Entry', quantity: 1 })
      .expect(403);
  });

  it('should create a root category and a child category', async () => {
    const rootResponse = await adminRequest()
      .post('/category')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .send({
        name: rootCategoryName,
        description: 'Herramientas manuales y eléctricas',
      })
      .expect(201);

    expect(rootResponse.body.id).toBeTruthy();
    expect(rootResponse.body.name).toBe(rootCategoryName);
    rootCategoryId = rootResponse.body.id;

    const childResponse = await adminRequest()
      .post('/category')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .send({ name: childCategoryName, parentId: rootCategoryId })
      .expect(201);

    expect(childResponse.body.parentId).toBe(rootCategoryId);
    childCategoryId = childResponse.body.id;
  });

  it('should return the category tree', async () => {
    const response = await adminRequest()
      .get('/category/tree')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .expect(200);

    const root = response.body.find(
      (category: { id: string }) => category.id === rootCategoryId,
    );
    expect(root).toBeTruthy();
    expect(root.name).toBe(rootCategoryName);
    expect(
      root.children.some(
        (category: { id: string }) => category.id === childCategoryId,
      ),
    ).toBe(true);
  });

  it('should search categories', async () => {
    const response = await adminRequest()
      .get('/category')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .query({ search: rootCategoryName })
      .expect(200);

    expect(response.body.count).toBe(1);
    expect(response.body.items[0].id).toBe(rootCategoryId);
  });

  it('should update a category', async () => {
    const updatedName = `${childCategoryName} actualizadas`;
    const response = await adminRequest()
      .patch(`/category/${childCategoryId}`)
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .send({ name: updatedName })
      .expect(200);

    expect(response.body.name).toBe(updatedName);
  });

  it('should create an article', async () => {
    const response = await adminRequest()
      .post('/article')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .send({
        sku,
        name: articleName,
        description: 'Martillo con mango de madera',
        categoryId: rootCategoryId,
        unitOfMeasure: 'Unit',
        costPrice: 100,
        salePrice: 150,
        minStock: 5,
      })
      .expect(201);

    expect(response.body.id).toBeTruthy();
    expect(response.body.sku).toBe(sku);
    expect(response.body.currentStock).toBe(0);
    expect(typeof response.body.costPrice).toBe('number');
    articleId = response.body.id;
  });

  it('should search articles by SKU and filter by category', async () => {
    const searchResponse = await adminRequest()
      .get('/article')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .query({ search: sku })
      .expect(200);

    expect(searchResponse.body.count).toBe(1);
    expect(searchResponse.body.items[0].id).toBe(articleId);

    const filterResponse = await adminRequest()
      .get('/article')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .query({ categoryId: rootCategoryId })
      .expect(200);

    expect(filterResponse.body.count).toBe(1);
    expect(filterResponse.body.items[0].id).toBe(articleId);
  });

  it('should register a stock entry', async () => {
    const response = await adminRequest()
      .post('/stock-movement')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .send({
        articleId,
        type: 'Entry',
        quantity: 10,
        reason: 'Compra a proveedor',
      })
      .expect(201);

    expect(response.body.quantity).toBe(10);
    expect(response.body.previousStock).toBe(0);
    expect(response.body.resultingStock).toBe(10);
  });

  it('should register a stock exit', async () => {
    const response = await adminRequest()
      .post('/stock-movement')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .send({ articleId, type: 'Exit', quantity: 3 })
      .expect(201);

    expect(response.body.quantity).toBe(-3);
    expect(response.body.previousStock).toBe(10);
    expect(response.body.resultingStock).toBe(7);
  });

  it('should reject an exit larger than the current stock', async () => {
    await adminRequest()
      .post('/stock-movement')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .send({ articleId, type: 'Exit', quantity: 100 })
      .expect(400);
  });

  it('should register a negative adjustment', async () => {
    const response = await adminRequest()
      .post('/stock-movement')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .send({ articleId, type: 'Adjustment', quantity: -2 })
      .expect(201);

    expect(response.body.quantity).toBe(-2);
    expect(response.body.previousStock).toBe(7);
    expect(response.body.resultingStock).toBe(5);
  });

  it('should expose the current stock on the article', async () => {
    const response = await adminRequest()
      .get(`/article/${articleId}`)
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .expect(200);

    expect(response.body.currentStock).toBe(5);
  });

  it('should list low stock articles', async () => {
    const response = await adminRequest()
      .get('/article/low-stock')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .expect(200);

    expect(response.body.count).toBe(1);
    expect(response.body.items[0].id).toBe(articleId);
    expect(response.body.items[0].currentStock).toBe(5);
  });

  it('should return the stock balance', async () => {
    const response = await adminRequest()
      .get('/article/stock-balance')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .expect(200);

    expect(response.body.totalArticles).toBe(1);
    expect(response.body.totalUnits).toBe(5);
    expect(response.body.totalValue).toBe(500);

    const categoryBalance = response.body.byCategory.find(
      (item: { categoryId: string }) => item.categoryId === rootCategoryId,
    );
    expect(categoryBalance).toBeTruthy();
    expect(categoryBalance.totalUnits).toBe(5);
    expect(categoryBalance.totalValue).toBe(500);
  });

  it('should list stock movements with filters', async () => {
    const entryResponse = await adminRequest()
      .get('/stock-movement')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .query({ articleId, type: 'Entry' })
      .expect(200);

    expect(entryResponse.body.count).toBe(1);
    expect(entryResponse.body.items[0].quantity).toBe(10);

    const allResponse = await adminRequest()
      .get('/stock-movement')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .query({ articleId })
      .expect(200);

    expect(allResponse.body.count).toBe(3);
  });

  it('should not delete a category with subcategories', async () => {
    await adminRequest()
      .delete(`/category/${rootCategoryId}`)
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .expect(400);
  });

  it('should soft delete an article and a leaf category', async () => {
    await adminRequest()
      .delete(`/article/${articleId}`)
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .expect(200);
    await adminRequest()
      .delete(`/category/${childCategoryId}`)
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .expect(200);
  });

  it('should exclude deleted articles from the stock balance', async () => {
    const response = await adminRequest()
      .get('/article/stock-balance')
      .set('Authorization', `Bearer ${auth.adminToken}`)
      .expect(200);

    expect(response.body.totalArticles).toBe(0);
    expect(response.body.totalUnits).toBe(0);
    expect(response.body.totalValue).toBe(0);
  });
});
