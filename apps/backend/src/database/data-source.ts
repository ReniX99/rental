import { ConfigModule, ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import '../config/config.module.js';
import { getDatabaseOptions } from './database.config.js';

await ConfigModule.envVariablesLoaded;

export default new DataSource(getDatabaseOptions(new ConfigService()));
