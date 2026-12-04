import { exec } from 'child_process';

const command = `pnpm build && pnpm typeorm migration:generate -d ./dist/config/database/data.source.js src/database/migrations/${process.argv[2]}`;
(() =>
  exec(command, (error, stdout, stderr) => {
    if (error !== null) {
      console.error(stderr);
    }
    console.log(stdout);
  }))();
