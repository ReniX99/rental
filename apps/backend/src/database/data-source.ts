import { ConfigModule, ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import '../config/config.module';
import { getDatabaseOptions } from './database.config';

export default ConfigModule.envVariablesLoaded.then(
  () => new DataSource(getDatabaseOptions(new ConfigService())),
);
