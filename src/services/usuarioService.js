import { parse } from 'csv-parse';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import logger from '../config/logger.js';

const REGLAS = {
  codigo: [
    { test: v => !/\s/.test(v),               msg: 'No debe contener espacios.' },
    { test: v => /^[a-zA-Z0-9_-]+$/.test(v),  msg: 'Solo letras, números, guiones y guiones bajos.' },
  ],
  nickname: [
    { test: v => !/\s/.test(v),               msg: 'No debe contener espacios.' },
    { test: v => v.length >= 3,               msg: 'Mínimo 3 caracteres.' },
    { test: v => /^[a-zA-Z0-9_]+$/.test(v),  msg: 'Solo letras, números y guiones bajos.' },
  ],
  nombre: [
    { test: v => v.trim().length >= 2,        msg: 'Mínimo 2 caracteres.' },
  ],
  email: [
    { test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), msg: 'Formato de email inválido.' },
  ],
  password: [
    { test: v => !/\s/.test(v),               msg: 'No debe contener espacios en blanco.' },
    { test: v => v.length >= 6,               msg: 'Mínimo 6 caracteres.' },
  ],
};

function validarUsuario(fila) {
  const errores = [];
  for (const [campo, reglas] of Object.entries(REGLAS)) {
    const valor = fila[campo] ?? '';
    for (const { test, msg } of reglas) {
      if (!test(valor)) {
        errores.push(`${campo}: ${msg}`);
        break;
      }
    }
  }
  return errores;
}

function parsearCSV(buffer) { // esta funcion retorna una promesa que se resuelve con los registros parseados o se rechaza con un error
  return new Promise((resolve, reject) => {
    parse(buffer, { //buffer es el contenido del archivo csv que se va a parsear
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_quotes: true,
      relax_column_count: true,
      quote: false,
    }, (err, registros) => {
      if (err) return reject(err);
      resolve(registros);
    });
  });
}

async function importarDesdeCSV(buffer) {
  const registros = await parsearCSV(buffer);

  if (registros.length === 0) {
    throw new Error('El CSV está vacío o no tiene datos válidos.');
  }

  logger.info(`Iniciando importación: ${registros.length} registros encontrados.`);

  const resultados = { insertados: 0, errores: [] };

  for (const [i, fila] of registros.entries()) {
    const { codigo, nickname, nombre, email, password } = fila;

    if (!codigo || !nickname || !nombre || !email || !password) {
      logger.warn(`Fila ${i + 2}: faltan campos obligatorios.`);
      resultados.errores.push({ fila: i + 2, error: 'Faltan campos obligatorios.' });
      continue;
    }

    const erroresValidacion = validarUsuario(fila);
    if (erroresValidacion.length > 0) {
      logger.warn(`Fila ${i + 2} (${email}): errores de validación — ${erroresValidacion.join(', ')}`);
      resultados.errores.push({ fila: i + 2, email, errores: erroresValidacion });
      continue;
    }

    try {
      const hash = await bcrypt.hash(password, 10);
      await User.create({ codigo, nickname, nombre, email, password: hash });
      resultados.insertados++;
      logger.debug(`Fila ${i + 2}: usuario ${email} insertado.`);
    } catch (error) {
      logger.error(`Fila ${i + 2} (${email}): error al insertar — ${error.message}`);
      resultados.errores.push({ fila: i + 2, email, error: error.message });
    }
  }

  logger.info(`Importación finalizada: ${resultados.insertados} insertados, ${resultados.errores.length} errores.`);

  return resultados;
}

export { importarDesdeCSV };
