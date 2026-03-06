import express from 'express';
import routes from './routes/index.js';
import usuariosRoutes from './routes/usuarios.js';

const app = express();

app.use(express.json());

app.use('/api', routes);
app.use('/api/usuarios', usuariosRoutes);

export default app;
