import { crearApp } from './app.js';
import { crearBaseDeDatos } from './baseDeDatos.js';

const urlBase = process.env.DATABASE_URL;
if (!urlBase) {
  throw new Error('Falta DATABASE_URL: copiá api/.env.example a api/.env y completalo');
}

const port = Number(process.env.PORT ?? 3000);
const app = crearApp(crearBaseDeDatos(urlBase));

app.listen(port, () => {
  console.log(`API de Feria Andina escuchando en http://localhost:${port}`);
});
