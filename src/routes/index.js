import { Router } from 'express';
import sequelize from '../config/db.js';
import logger from '../config/logger.js';

const router = Router();

router.get('/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ status: 'ok', db: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

export default router;
