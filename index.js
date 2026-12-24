const express = require('express');
const { sequelize } = require('./src/models');
const errorHandler = require('./src/middleware/errorHandler');

if ((process.env.JWT_SECRET || '').length < 32) throw new Error('JWT_SECRET minimal 32 karakter');

const app = express();
const swaggerUi = require('swagger-ui-express');
const spec = require('./docs/swagger');
app.get('/api-docs.json', (req, res) => res.json(spec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec));
app.use(express.json({ limit: '100kb' }));
app.get('/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/admin/pemilik', require('./src/routes/pemilikRoutes'));
app.use('/api/admin/motor', require('./src/routes/motorAdminRoutes'));
app.use('/api/motor', require('./src/routes/motorRoutes'));
app.use('/api/pesanan', require('./src/routes/pesananRoutes'));
app.use('/api/favorit', require('./src/routes/favoritRoutes'));
app.use('/api/ulasan', require('./src/routes/ulasanRoutes'));
app.use('/api/admin', require('./src/routes/adminRoutes'));
app.use((req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan' }));
app.use(errorHandler);


if (require.main === module) {
  const port = process.env.PORT || 3000;
  sequelize.authenticate()
    .then(() => {
      const server = app.listen(port, '0.0.0.0', () => console.log(`Server berjalan di port ${port}`));
      server.ref();
    })
    .catch((e) => { console.error(e.message); process.exit(1); });
}

module.exports = app;