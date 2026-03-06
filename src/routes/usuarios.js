import { Router } from 'express';
import multer from 'multer';
import { importarDesdeCSV } from '../services/usuarioService.js';
import logger from '../config/logger.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// POST /api/usuarios/importar
router.post('/importar', upload.single('archivo'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No se envió ningún archivo.' });
  }

  try {
    const resultados = await importarDesdeCSV(req.file.buffer);
    res.json(resultados);
  } catch (error) {
    logger.error(`Error procesando archivo "${req.file.originalname}": ${error.message}`);
    res.status(400).json({ error: error.message });
  }
});

export default router;
