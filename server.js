const express = require('express');
const { MongoClient } = require('mongodb');
const os = require('os');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('ERROR: La variable de entorno MONGODB_URI no esta definida.');
  process.exit(1);
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let coleccionProductos;

async function conectarDB() {
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  // Base de datos llamada explicitamente "comercial_db"
  const db = client.db('comercial_db');
  coleccionProductos = db.collection('productos');
  console.log('Conectado exitosamente a MongoDB Atlas -> Base de datos: comercial_db');
}

// Endpoint de telemetria del contenedor
app.get('/api/estado', (req, res) => {
  res.json({
    estado: 'ACTIVO',
    contenedorId: os.hostname(),
    plataforma: process.platform,
    arquitectura: process.arch
  });
});

// GET: Obtener todos los productos
app.get('/api/productos', async (req, res) => {
  try {
    const lista = await coleccionProductos
      .find({})
      .sort({ _id: -1 })
      .toArray();
    res.status(200).json(lista);
  } catch (error) {
    res.status(500).json({ error: 'Error al consultar la base de datos.' });
  }
});

conectarDB()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Servicio Web escuchando en puerto ${PORT} | Contenedor: ${os.hostname()}`);
    });
  })
  .catch((err) => {
    console.error('Fallo critico de conexion a MongoDB Atlas:', err.name);
    process.exit(1);
  });