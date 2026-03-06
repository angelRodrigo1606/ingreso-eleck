# Tareas: Implementar sistema de logs profesional

## ~~1. Instalar librería de logging~~ ✓ COMPLETADA
- ~~Instalar **Winston** (`npm install winston`) o **Pino** (`npm install pino pino-http`)~~
- ~~Crear archivo `src/config/logger.js` con la configuración central del logger~~
- ~~Definir niveles: `error`, `warn`, `info`, `debug`~~
- ~~Salida en consola durante desarrollo, JSON en producción~~

## 2. Agregar logging de solicitudes HTTP
- Instalar **Morgan** (`npm install morgan`) o usar el transport HTTP de Pino
- Registrar por cada request: método, URL, status code, tiempo de respuesta, IP
- Configurar en `src/app.js`

## 3. Reemplazar logs de errores CSV (`.txt`) por JSON estructurado
- Actualmente eliminado. Reimplementar en `src/services/usuarioService.js`
- Formato objetivo por entrada:
  ```json
  {
    "timestamp": "...",
    "nivel": "error",
    "archivo": "usuarios.csv",
    "fila": 5,
    "email": "test@test.com",
    "detalle": "password: Mínimo 6 caracteres."
  }
  ```
- Guardar en `/logs/` con nombre legible: `errores_YYYY-MM-DD.json`

## 4. Agregar rotación de archivos de log
- Instalar `winston-daily-rotate-file` (si se usa Winston)
- Dividir logs por día
- Eliminar logs con más de N días automáticamente

## 5. Loguear errores inesperados del servidor
- En `src/routes/usuarios.js`, el bloque `catch` actualmente solo responde al cliente
- Agregar `logger.error(...)` con `error.message` y `error.stack` antes de responder

## 6. No exponer detalles internos al cliente en producción
- En el `catch` de `src/routes/usuarios.js`, devolver mensaje genérico al cliente
- Guardar el detalle completo solo en el log interno

## 7. Log de inicio del servidor
- Reemplazar el `console.log` en `src/index.js` por `logger.info(...)`
