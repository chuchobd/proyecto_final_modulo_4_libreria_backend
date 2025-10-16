import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json()); // para leer JSON del body

// Conexión a MongoDB
const { MONGODB_URI, PORT = 3001 } = process.env;

if (!MONGODB_URI) {
  console.error('Falta MONGODB_URI en el .env');
  process.exit(1);
}

mongoose
  .connect(MONGODB_URI, {
    // recomendacion encontrada en goole como opciones modernas de Mongoose 8: ya no son necesarias useNewUrlParser/useUnifiedTopology
  })
  .then(() => console.log('✅ Conectado a MongoDB'))
  .catch((err) => {
    console.error('❌ Error de conexión a MongoDB:', err.message);
    process.exit(1);
  });

// Modelo Book
const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, index: true },
    author: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

const Book = mongoose.model('Book', bookSchema);

// Rutas
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, message: 'API funcionando' });
});

// Crear un libro probando desde la terminal ya que no he hecho el frontend aun
app.post('/api/books', async (req, res) => {
  try {
    const { title, author, country } = req.body;

    if (!title || !author || !country) {
      return res.status(400).json({ error: 'title, author y country son requeridos' });
    }

    const book = await Book.create({ title, author, country });
    return res.status(201).json(book);
  } catch (err) {
    console.error('POST /api/books error:', err);
    return res.status(500).json({ error: 'Error creando el libro' });
  }
});

// Listar todos los libros probando desde la terminal ya que no he hecho el frontend aun
app.get('/api/books', async (_req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    return res.json(books);
  } catch (err) {
    console.error('GET /api/books error:', err);
    return res.status(500).json({ error: 'Error listando libros' });
  }
});

// Obtener por ID probando desde la terminal ya que no he hecho el frontend aun
app.get('/api/books/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Libro no encontrado' });
    return res.json(book);
  } catch (err) {
    console.error('GET /api/books/:id error:', err);
    return res.status(400).json({ error: 'ID inválido' });
  }
});

// Obtener por título (para tu card "Don Quijote") probando desde la terminal ya que no he hecho el frontend aun
app.get('/api/books/by-title/:title', async (req, res) => {
  try {
    // búsqueda sin importar  mayusculas/minisculas
    const title = req.params.title;
    const book = await Book.findOne({ title: new RegExp(`^${title}$`, 'i') });
    if (!book) return res.status(404).json({ error: 'Libro no encontrado' });
    return res.json(book);
  } catch (err) {
    console.error('GET /api/books/by-title/:title error:', err);
    return res.status(500).json({ error: 'Error buscando el libro' });
  }
});

// Agregado opcional: crea "Don Quijote" si no existe probando desde la terminal ya que no he hecho el frontend aun
app.post('/api/seed/don-quijote', async (_req, res) => {
  try {
    const exists = await Book.findOne({ title: new RegExp('^Don Quijote$', 'i') });
    if (exists) return res.json({ message: 'Ya existe Don Quijote', book: exists });

    const book = await Book.create({
      title: 'Don Quijote',
      author: 'Cervantes',
      country: 'España'
    });

    return res.status(201).json({ message: 'Creado', book });
  } catch (err) {
    console.error('POST /api/seed/don-quijote error:', err);
    return res.status(500).json({ error: 'Error al sembrar Don Quijote' });
  }
});

// 404 genérico
app.use((_req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

app.listen(PORT, () => {
  console.log(`🚀 Backend escuchando en http://localhost:${PORT}`);
});
