import { createLogger, format, transports } from 'winston';

const isDev = process.env.NODE_ENV !== 'production';

const logger = createLogger({
  level: isDev ? 'debug' : 'info',
  format: isDev
    ? format.combine(
        format.colorize(), // Colorea los mensajes de log para facilitar su lectura en desarrollo
        format.timestamp({ format: 'HH:mm:ss' }),  // Agrega un timestamp a cada mensaje de log
        format.printf(({ timestamp, level, message }) => `${timestamp} [${level}]: ${message}`) // Formatea los mensajes de log con timestamp, nivel y mensaje
      )
    : format.combine(
        format.timestamp(), // Agrega un timestamp a cada mensaje de log
        format.json() // Formatea los mensajes de log en formato JSON
      ),
  transports: [new transports.Console()], // Configura el transporte para enviar los logs a la consola
});

export default logger;
