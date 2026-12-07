import * as bcrypt from 'bcrypt';
import { DataSource, IsNull } from 'typeorm';
import { Article } from '../../entities/article.entity';
import { Category } from '../../entities/category.entity';
import { Customer } from '../../entities/customer.entity';
import { Role } from '../../entities/role.entity';
import { StockMovement } from '../../entities/stock-movement.entity';
import { User } from '../../entities/user.entity';
import { UnitOfMeasureEnum } from '../../models/article/unit-of-measure.enum';
import { CustomerDocumentTypeEnum } from '../../models/customer/customer-document-type.enum';
import { RoleEnum } from '../../models/role/role.enum';
import { StockMovementTypeEnum } from '../../models/stock-movement/stock-movement-type.enum';

export const DEMO_USER = {
  email: 'admin@laferre.uy',
  password: 'Ferre123!',
  firstName: 'Admin',
  lastName: 'La Ferre',
};

interface DemoCategory {
  name: string;
  description?: string;
  children?: DemoCategory[];
}

interface DemoArticle {
  sku: string;
  name: string;
  description?: string;
  category: string;
  unitOfMeasure: UnitOfMeasureEnum;
  costPrice: number;
  salePrice: number;
  minStock: number;
  currentStock: number;
  /** Units sold in the last movement, used to build a richer history. */
  exitQuantity?: number;
}

interface DemoCustomer {
  name: string;
  documentType: CustomerDocumentTypeEnum;
  documentNumber: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  notes?: string;
}

const demoCategories: DemoCategory[] = [
  {
    name: 'Herramientas manuales',
    description: 'Herramientas de uso manual para taller y obra',
    children: [
      { name: 'Martillos y mazas' },
      { name: 'Destornilladores' },
      { name: 'Llaves y tubos' },
      { name: 'Medición' },
    ],
  },
  {
    name: 'Herramientas eléctricas',
    description: 'Máquinas y accesorios eléctricos',
    children: [{ name: 'Taladros' }, { name: 'Amoladoras' }],
  },
  {
    name: 'Pinturas y accesorios',
    description: 'Pinturas, solventes y herramientas de aplicación',
    children: [{ name: 'Pinturas' }, { name: 'Accesorios de pintura' }],
  },
  {
    name: 'Plomería',
    description: 'Caños, conexiones y grifería',
    children: [{ name: 'Caños y conexiones' }, { name: 'Grifería' }],
  },
  {
    name: 'Electricidad',
    description: 'Cables, tomas y materiales eléctricos',
    children: [{ name: 'Cables' }, { name: 'Accesorios eléctricos' }],
  },
  {
    name: 'Fijaciones y tornillería',
    description: 'Tornillos, tarugos y anclajes',
    children: [{ name: 'Tornillos' }, { name: 'Tarugos' }],
  },
  {
    name: 'Seguridad industrial',
    description: 'Protección personal y señalización',
  },
];

const demoArticles: DemoArticle[] = [
  {
    sku: 'HAM-001',
    name: 'Martillo de acero 500 g',
    description: 'Mango de madera de fresno, cabeza de acero forjado.',
    category: 'Martillos y mazas',
    unitOfMeasure: UnitOfMeasureEnum.Unit,
    costPrice: 480,
    salePrice: 790,
    minStock: 5,
    currentStock: 24,
    exitQuantity: 6,
  },
  {
    sku: 'HAM-002',
    name: 'Maza de goma 900 g',
    description: 'Cabeza de goma maciza, ideal para colocación de cerámicos.',
    category: 'Martillos y mazas',
    unitOfMeasure: UnitOfMeasureEnum.Unit,
    costPrice: 620,
    salePrice: 980,
    minStock: 4,
    currentStock: 12,
  },
  {
    sku: 'DES-001',
    name: 'Juego de destornilladores 6 piezas',
    description: 'Puntas planas y Phillips, mangos bi-material.',
    category: 'Destornilladores',
    unitOfMeasure: UnitOfMeasureEnum.Package,
    costPrice: 890,
    salePrice: 1390,
    minStock: 4,
    currentStock: 18,
  },
  {
    sku: 'LLA-001',
    name: 'Llave combinada 12 mm',
    description: 'Acero cromo vanadio, acabado satinado.',
    category: 'Llaves y tubos',
    unitOfMeasure: UnitOfMeasureEnum.Unit,
    costPrice: 210,
    salePrice: 340,
    minStock: 10,
    currentStock: 40,
  },
  {
    sku: 'MED-001',
    name: 'Cinta métrica 5 m',
    description: 'Carcasa ABS, freno y clip de cinturón.',
    category: 'Medición',
    unitOfMeasure: UnitOfMeasureEnum.Unit,
    costPrice: 240,
    salePrice: 390,
    minStock: 8,
    currentStock: 30,
  },
  {
    sku: 'MED-002',
    name: 'Nivel de burbuja 60 cm',
    description: 'Perfil de aluminio, tres burbujas.',
    category: 'Medición',
    unitOfMeasure: UnitOfMeasureEnum.Unit,
    costPrice: 560,
    salePrice: 890,
    minStock: 4,
    currentStock: 11,
  },
  {
    sku: 'TAL-001',
    name: 'Taladro percutor 650 W',
    description: 'Mandril 13 mm, velocidad variable y función percusión.',
    category: 'Taladros',
    unitOfMeasure: UnitOfMeasureEnum.Unit,
    costPrice: 4250,
    salePrice: 6290,
    minStock: 3,
    currentStock: 7,
    exitQuantity: 2,
  },
  {
    sku: 'TAL-002',
    name: 'Juego de mechas para hormigón (5 uds.)',
    description: 'Mechas SDS de 5 a 10 mm.',
    category: 'Taladros',
    unitOfMeasure: UnitOfMeasureEnum.Package,
    costPrice: 720,
    salePrice: 1150,
    minStock: 5,
    currentStock: 9,
  },
  {
    sku: 'AMO-001',
    name: 'Amoladora angular 4 1/2"',
    description: '850 W, disco de 115 mm, empuñadura lateral.',
    category: 'Amoladoras',
    unitOfMeasure: UnitOfMeasureEnum.Unit,
    costPrice: 3890,
    salePrice: 5490,
    minStock: 4,
    currentStock: 3,
    exitQuantity: 2,
  },
  {
    sku: 'PIN-001',
    name: 'Pintura látex interior blanco 4 L',
    description: 'Acrílica lavable, rendimiento aproximado 40 m².',
    category: 'Pinturas',
    unitOfMeasure: UnitOfMeasureEnum.Liter,
    costPrice: 980,
    salePrice: 1590,
    minStock: 8,
    currentStock: 32,
    exitQuantity: 4,
  },
  {
    sku: 'PIN-004',
    name: 'Rodillo antigota 22 cm',
    description: 'Felpa sintética, mango ergonómico.',
    category: 'Accesorios de pintura',
    unitOfMeasure: UnitOfMeasureEnum.Unit,
    costPrice: 260,
    salePrice: 420,
    minStock: 12,
    currentStock: 56,
  },
  {
    sku: 'PIN-010',
    name: 'Thinner sintético 1 L',
    description: 'Diluyente para esmaltes y barnices.',
    category: 'Pinturas',
    unitOfMeasure: UnitOfMeasureEnum.Liter,
    costPrice: 180,
    salePrice: 290,
    minStock: 6,
    currentStock: 26,
  },
  {
    sku: 'PLM-001',
    name: 'Caño PVC 110 mm x 3 m',
    description: 'Desagüe cloacal, norma ISO.',
    category: 'Caños y conexiones',
    unitOfMeasure: UnitOfMeasureEnum.Unit,
    costPrice: 640,
    salePrice: 980,
    minStock: 4,
    currentStock: 14,
  },
  {
    sku: 'PLM-002',
    name: 'Grifería monocomando cocina',
    description: 'Acero inoxidable, caño móvil y aireador.',
    category: 'Grifería',
    unitOfMeasure: UnitOfMeasureEnum.Unit,
    costPrice: 2450,
    salePrice: 3690,
    minStock: 3,
    currentStock: 0,
    exitQuantity: 1,
  },
  {
    sku: 'ELE-001',
    name: 'Cable unipolar 2,5 mm x 100 m',
    description: 'Cobre recocido, aislación PVC 750 V.',
    category: 'Cables',
    unitOfMeasure: UnitOfMeasureEnum.Roll,
    costPrice: 3150,
    salePrice: 4290,
    minStock: 3,
    currentStock: 9,
  },
  {
    sku: 'ELE-002',
    name: 'Toma doble 10 A',
    description: 'Módulo para caja rectangular, línea blanca.',
    category: 'Accesorios eléctricos',
    unitOfMeasure: UnitOfMeasureEnum.Unit,
    costPrice: 190,
    salePrice: 310,
    minStock: 20,
    currentStock: 75,
  },
  {
    sku: 'FIJ-001',
    name: 'Tornillo autoperforante 8 x 1" (caja 100)',
    description: 'Punta mecha, cabeza hexagonal.',
    category: 'Tornillos',
    unitOfMeasure: UnitOfMeasureEnum.Package,
    costPrice: 210,
    salePrice: 350,
    minStock: 10,
    currentStock: 48,
  },
  {
    sku: 'FIJ-002',
    name: 'Tarugo nylon 8 mm (bolsa 50)',
    description: 'Con tope, para paredes macizas y huecas.',
    category: 'Tarugos',
    unitOfMeasure: UnitOfMeasureEnum.Package,
    costPrice: 150,
    salePrice: 240,
    minStock: 10,
    currentStock: 5,
  },
  {
    sku: 'SEG-001',
    name: 'Casco de seguridad',
    description: 'Suspensión de 6 puntos, norma ANSI Z89.1.',
    category: 'Seguridad industrial',
    unitOfMeasure: UnitOfMeasureEnum.Unit,
    costPrice: 520,
    salePrice: 850,
    minStock: 6,
    currentStock: 22,
  },
  {
    sku: 'SEG-002',
    name: 'Guantes de nitrilo (par)',
    description: 'Resistentes a solventes y aceites.',
    category: 'Seguridad industrial',
    unitOfMeasure: UnitOfMeasureEnum.Package,
    costPrice: 90,
    salePrice: 160,
    minStock: 30,
    currentStock: 120,
  },
];

const demoCustomers: DemoCustomer[] = [
  {
    name: 'Juan Pérez',
    documentType: CustomerDocumentTypeEnum.Ci,
    documentNumber: '41234567',
    email: 'juan.perez@example.com',
    phone: '099 123 456',
    address: 'Av. 18 de Julio 1234',
    city: 'Montevideo',
    notes: 'Cliente minorista',
  },
  {
    name: 'María Rodríguez',
    documentType: CustomerDocumentTypeEnum.Ci,
    documentNumber: '39876542',
    email: 'maria.rodriguez@example.com',
    phone: '098 234 567',
    address: 'Bulevar España 2345',
    city: 'Montevideo',
  },
  {
    name: 'Carlos Silva',
    documentType: CustomerDocumentTypeEnum.Rut,
    documentNumber: '21123456001',
    email: 'carlos.silva@example.com',
    phone: '091 345 678',
    address: 'Av. Italia 3456',
    city: 'Montevideo',
    notes: 'Empresa constructora',
  },
  {
    name: 'Ferretería El Tornillo',
    documentType: CustomerDocumentTypeEnum.Rut,
    documentNumber: '21876543001',
    email: 'ventas@eltornillo.example.com',
    phone: '2900 4567',
    address: 'Rivera 456',
    city: 'Salto',
    notes: 'Cliente mayorista',
  },
  {
    name: 'Laura Fernández',
    documentType: CustomerDocumentTypeEnum.Ci,
    documentNumber: '45678912',
    email: 'laura.fernandez@example.com',
    phone: '095 456 789',
    address: 'Av. Roosevelt 567',
    city: 'Punta del Este',
  },
  {
    name: 'Diego Martínez',
    documentType: CustomerDocumentTypeEnum.Ci,
    documentNumber: '38765432',
    email: 'diego.martinez@example.com',
    phone: '094 567 890',
    address: 'Av. Artigas 678',
    city: 'Las Piedras',
  },
];

function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(10, 30, 0, 0);
  return date;
}

async function seedAdminUser(dataSource: DataSource): Promise<void> {
  const userRepository = dataSource.getRepository(User);
  const roleRepository = dataSource.getRepository(Role);

  const existing = await userRepository.findOne({
    where: { email: DEMO_USER.email },
    withDeleted: true,
  });
  if (existing) {
    console.log(`  · usuario demo ya existe (${DEMO_USER.email})`);
    return;
  }

  const adminRole = await roleRepository.findOne({
    where: { name: RoleEnum.Admin },
  });
  if (!adminRole) {
    throw new Error('El rol Admin no existe. Corré primero los seeds base.');
  }

  const password = await bcrypt.hash(DEMO_USER.password, 10);
  await userRepository.save(
    userRepository.create({
      firstName: DEMO_USER.firstName,
      lastName: DEMO_USER.lastName,
      email: DEMO_USER.email,
      password,
      roleId: adminRole.id,
    }),
  );
  console.log(`  · usuario demo creado (${DEMO_USER.email})`);
}

async function seedDemoCategories(
  dataSource: DataSource,
): Promise<Map<string, Category>> {
  const repository = dataSource.getRepository(Category);
  const byName = new Map<string, Category>();

  const ensureCategory = async (
    category: DemoCategory,
    parent?: Category,
  ): Promise<Category> => {
    const where = parent
      ? { name: category.name, parentId: parent.id }
      : { name: category.name, parentId: IsNull() };

    let record = await repository.findOne({ where });
    if (!record) {
      record = await repository.save(
        repository.create({
          name: category.name,
          description: category.description,
          parentId: parent?.id,
        }),
      );
    }
    byName.set(category.name, record);

    for (const child of category.children ?? []) {
      await ensureCategory(child, record);
    }
    return record;
  };

  for (const category of demoCategories) {
    await ensureCategory(category);
  }

  return byName;
}

async function seedDemoCustomers(dataSource: DataSource): Promise<Customer[]> {
  const repository = dataSource.getRepository(Customer);
  const customers: Customer[] = [];

  for (const demo of demoCustomers) {
    let record = await repository.findOne({
      where: { documentNumber: demo.documentNumber },
    });
    if (!record) {
      record = await repository.save(repository.create(demo));
    }
    customers.push(record);
  }

  console.log(`  · ${customers.length} clientes demo disponibles`);
  return customers;
}

async function seedDemoArticles(
  dataSource: DataSource,
  categories: Map<string, Category>,
  customers: Customer[],
): Promise<number> {
  const articleRepository = dataSource.getRepository(Article);
  const movementRepository = dataSource.getRepository(StockMovement);
  let created = 0;

  for (const demo of demoArticles) {
    const exists = await articleRepository.findOne({
      where: { sku: demo.sku },
      withDeleted: true,
    });
    if (exists) continue;

    const category = categories.get(demo.category);
    const article = await articleRepository.save(
      articleRepository.create({
        sku: demo.sku,
        name: demo.name,
        description: demo.description,
        categoryId: category?.id,
        unitOfMeasure: demo.unitOfMeasure,
        costPrice: demo.costPrice,
        salePrice: demo.salePrice,
        minStock: demo.minStock,
        currentStock: demo.currentStock,
      }),
    );
    created += 1;

    const exitQuantity = demo.exitQuantity ?? 0;
    const entryQuantity = demo.currentStock + exitQuantity;
    const entryDate = daysAgo(28 - (created % 12));

    await movementRepository.save(
      movementRepository.create({
        articleId: article.id,
        type: StockMovementTypeEnum.Entry,
        quantity: entryQuantity,
        previousStock: 0,
        resultingStock: entryQuantity,
        reason: 'Carga inicial de inventario',
        createdAt: entryDate,
        updatedAt: entryDate,
      }),
    );

    if (exitQuantity > 0) {
      const exitDate = daysAgo(10 - (created % 6));
      const customer =
        customers.length > 0
          ? customers[created % customers.length]
          : undefined;
      await movementRepository.save(
        movementRepository.create({
          articleId: article.id,
          customerId: customer?.id,
          type: StockMovementTypeEnum.Exit,
          quantity: exitQuantity,
          previousStock: entryQuantity,
          resultingStock: demo.currentStock,
          reason: 'Venta en mostrador',
          createdAt: exitDate,
          updatedAt: exitDate,
        }),
      );
    }
  }

  if (customers.length > 0) {
    let customerIndex = 0;
    for (const demo of demoArticles) {
      if (!demo.exitQuantity) continue;

      const article = await articleRepository.findOne({
        where: { sku: demo.sku },
      });
      if (!article) continue;

      const movement = await movementRepository.findOne({
        where: {
          articleId: article.id,
          type: StockMovementTypeEnum.Exit,
          reason: 'Venta en mostrador',
          customerId: IsNull(),
        },
        order: { createdAt: 'DESC' },
      });
      if (!movement) continue;

      movement.customerId = customers[customerIndex % customers.length].id;
      customerIndex += 1;
      await movementRepository.save(movement);
    }
  }

  return created;
}

export async function seedDemoData(dataSource: DataSource): Promise<void> {
  console.log('Seeding demo data...');
  await seedAdminUser(dataSource);
  const categories = await seedDemoCategories(dataSource);
  const customers = await seedDemoCustomers(dataSource);
  const created = await seedDemoArticles(dataSource, categories, customers);
  console.log(`  · ${created} artículos demo creados`);
}
