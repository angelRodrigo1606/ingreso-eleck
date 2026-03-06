# ingreso-eleck

API REST en Node.js para importación masiva de usuarios desde archivos CSV.

## Tecnologías

- **Node.js** con ES Modules
- **Express 5**
- **Sequelize + MySQL**
- **Winston** — logging
- **bcryptjs** — hash de contraseñas
- **multer** — carga de archivos
- **csv-parse** — parseo de CSV

## Requisitos

- Node.js 18+
- MySQL

## Instalación

```bash
npm install
```

Crear un archivo `.env` en la raíz del proyecto:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_NAME=nombre_bd
DB_USER=usuario
DB_PASSWORD=contraseña
```

## Uso

```bash
# Desarrollo (con nodemon)
npm run dev

# Producción
npm start
```

## Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/health` | Estado del servidor y conexión a BD |
| `POST` | `/api/usuarios/importar` | Importa usuarios desde un archivo CSV |

### POST `/api/usuarios/importar`

Recibe un archivo CSV con los campos: `codigo`, `nickname`, `nombre`, `email`, `password`.

**Request:** `multipart/form-data` con campo `archivo`.

**Response:**

```json
{
  "insertados": 10,
  "errores": [
    {
      "fila": 3,
      "email": "usuario@ejemplo.com",
      "errores": ["password: Mínimo 6 caracteres."]
    }
  ]
}
```

### Formato del CSV

```csv
codigo,nickname,nombre,email,password
USR001,juanp,Juan Pérez,juan@ejemplo.com,secreto123
```

## Estructura del proyecto

```
src/
├── config/
│   ├── db.js         # Conexión Sequelize
│   └── logger.js     # Configuración Winston
├── models/
│   └── User.js       # Modelo de usuario
├── routes/
│   ├── index.js      # Ruta /health
│   └── usuarios.js   # Rutas de usuarios
├── services/
│   └── usuarioService.js  # Lógica de importación CSV
├── app.js
├── server.js
└── index.js
```

## Logs

En desarrollo los logs se muestran en consola con colores y timestamp corto.
En producción se emiten en formato JSON estructurado.

Los niveles usados son: `error`, `warn`, `info`, `debug`.
