import { DataSourceOptions } from 'typeorm';

require('dotenv').config({ quiet: true });

const options: DataSourceOptions = {
  type: 'postgres',
  port: Number.parseInt(process.env.POSTGRES_PORT),
  host: process.env.POSTGRES_HOST,
  username: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
  logging: process.env.APP_ENV != 'prod',
  entities: [__dirname + '/../../entities/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../../database/migrations/*{.ts,.js}'],
  migrationsTableName: 'migrations',
  migrationsRun: true,
  synchronize: false,
};

export default options;
