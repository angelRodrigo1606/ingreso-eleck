import sequelize from './config/db.js';
import './models/User.js';
import app from './app.js';
import logger from './config/logger.js';

try {
  await sequelize.authenticate();
  logger.info('Conexión a la base de datos establecida.');
  await sequelize.sync({ force: true });
  logger.info('Modelos sincronizados con la base de datos.');
} catch (error) {
  logger.error(`No se pudo conectar a la base de datos: ${error.message}`);
  process.exit(1);
}

export default app;
