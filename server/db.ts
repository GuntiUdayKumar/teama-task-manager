import { Sequelize } from 'sequelize';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const dbConnection = process.env.DB_CONNECTION || 'sqlite';
const dbName = process.env.DB_NAME || 'database.sqlite';

let sequelize: Sequelize;

if (dbConnection === 'mysql') {
  sequelize = new Sequelize(
    process.env.MYSQL_DATABASE || 'taskmanager',
    process.env.MYSQL_USER || 'root',
    process.env.MYSQL_PASSWORD || '',
    {
      host: process.env.MYSQL_HOST || 'localhost',
      port: Number(process.env.MYSQL_PORT) || 3306,
      dialect: 'mysql',
      logging: false,
    }
  );
} else {
  // Default to SQLite for local development in AI Studio
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(process.cwd(), dbName),
    logging: false,
  });
}

export { sequelize };
export default sequelize;
