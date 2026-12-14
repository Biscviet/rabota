import pg from 'pg';
import { config } from './config.js';


pg.types.setTypeParser(1082, (value) => value);
export const pool = new pg.Pool({ connectionString: config.databaseUrl });
export const query = (text, params) => pool.query(text, params);