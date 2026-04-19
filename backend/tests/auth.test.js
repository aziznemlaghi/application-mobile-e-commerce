// tests/auth.test.js
// Lancer avec : npm test

const request = require('supertest');

// Charger les variables d'env de test
process.env.JWT_SECRET         = 'test_secret';
process.env.STRIPE_SECRET_KEY  = 'sk_test_dummy';
process.env.DB_USER            = 'postgres';
process.env.DB_PASSWORD        = 'postgres';
process.env.DB_HOST            = 'localhost';
process.env.DB_PORT            = '5432';
process.env.DB_DATABASE        = 'socialshop_test';

const { app, server } = require('../server');

afterAll(async () => {
  server.close();
});

describe('Authentification', () => {
  const testEmail = `test_${Date.now()}@test.com`;

  it('POST /api/auth/register - devrait créer un utilisateur', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: testEmail, password: '123456', nom: 'Test User' });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toHaveProperty('email', testEmail);
  });

  it('POST /api/auth/register - email déjà utilisé', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: testEmail, password: '123456', nom: 'Duplicate' });

    expect(res.statusCode).toBe(409);
  });

  it('POST /api/auth/login - connexion réussie', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail, password: '123456' });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
  });

  it('POST /api/auth/login - mauvais mot de passe', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testEmail, password: 'mauvais' });

    expect(res.statusCode).toBe(401);
  });
});

describe('Produits', () => {
  it('GET /api/products - retourne la liste des produits', async () => {
    const res = await request(app).get('/api/products');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/products/999 - produit inexistant', async () => {
    const res = await request(app).get('/api/products/999');
    expect(res.statusCode).toBe(404);
  });
});

describe('Panier (protégé)', () => {
  it('GET /api/cart sans token - 401', async () => {
    const res = await request(app).get('/api/cart');
    expect(res.statusCode).toBe(401);
  });
});
