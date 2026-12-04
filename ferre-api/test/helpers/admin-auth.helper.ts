import { INestApplication } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
// eslint-disable-next-line @typescript-eslint/no-require-imports
import request = require('supertest');
import { DataSource, In } from 'typeorm';
import { seedRolePermissions } from '../../src/database/seeds/role-permission.seed';
import { RefreshToken } from '../../src/entities/refresh-token.entity';
import { Role } from '../../src/entities/role.entity';
import { User } from '../../src/entities/user.entity';
import { RoleEnum } from '../../src/models/role/role.enum';

const PASSWORD = 'E2ePassword123!';

export interface AuthFixture {
  adminToken: string;
  userToken: string;
  adminId: string;
  userId: string;
  adminEmail: string;
  userEmail: string;
  password: string;
  dataSource: DataSource;
}

const login = async (
  app: INestApplication,
  email: string,
): Promise<string> => {
  const response = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ email, password: PASSWORD })
    .expect(201);
  return response.body.accessToken;
};

export async function prepareAuth(
  app: INestApplication,
): Promise<AuthFixture> {
  const dataSource = app.get(DataSource);
  await seedRolePermissions(dataSource);

  const roleRepository = dataSource.getRepository(Role);
  const userRepository = dataSource.getRepository(User);

  const adminRole = await roleRepository.findOneByOrFail({
    name: RoleEnum.Admin,
  });
  const userRole = await roleRepository.findOneByOrFail({
    name: RoleEnum.User,
  });

  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const adminEmail = `admin-${suffix}@e2e.local`;
  const userEmail = `user-${suffix}@e2e.local`;
  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  const [admin, user] = await userRepository.save([
    userRepository.create({
      firstName: 'Admin',
      lastName: 'E2E',
      email: adminEmail,
      password: passwordHash,
      roleId: adminRole.id,
    }),
    userRepository.create({
      firstName: 'User',
      lastName: 'E2E',
      email: userEmail,
      password: passwordHash,
      roleId: userRole.id,
    }),
  ]);

  const [adminToken, userToken] = await Promise.all([
    login(app, adminEmail),
    login(app, userEmail),
  ]);

  return {
    adminToken,
    userToken,
    adminId: admin.id,
    userId: user.id,
    adminEmail,
    userEmail,
    password: PASSWORD,
    dataSource,
  };
}

export async function cleanupAuth(auth: AuthFixture): Promise<void> {
  const { dataSource, adminId, userId } = auth;
  await dataSource
    .getRepository(RefreshToken)
    .delete({ userId: In([adminId, userId]) });
  await dataSource.getRepository(User).delete({ id: In([adminId, userId]) });
}
