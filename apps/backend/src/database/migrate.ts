import dataSource from './data-source';

async function migrate(): Promise<void> {
  const database = await dataSource;
  await database.initialize();

  try {
    const migrations = await database.runMigrations();
    console.log(`Applied ${migrations.length} database migration(s).`);
  } finally {
    await database.destroy();
  }
}

void migrate().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : 'Database migration failed.',
  );
  process.exitCode = 1;
});
