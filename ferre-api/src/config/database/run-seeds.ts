import { seedDemoData } from '../../database/seeds/demo.seed';
import { seedRolePermissions } from '../../database/seeds/role-permission.seed';
import { AppDataSource } from './data.source';

async function runSeeds(): Promise<void> {
  await AppDataSource.initialize();
  try {
    console.log('Running seeds...');
    await seedRolePermissions(AppDataSource);
    await seedDemoData(AppDataSource);
    console.log('Seeds completed successfully.');
  } finally {
    await AppDataSource.destroy();
  }
}

runSeeds().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
