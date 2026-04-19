-- Script de migration SocialShop
-- Exécuter dans psql : psql -U postgres -d socialshop -f migration.sql
-- Ou via pgAdmin en ouvrant ce fichier

-- ─── Supprimer les tables existantes (optionnel, ordre important) ────────────
-- DROP TABLE IF EXISTS order_items, orders, carts, products, users CASCADE;

-- ─── Utilisateurs ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id               SERIAL PRIMARY KEY,
  email            VARCHAR(255) UNIQUE NOT NULL,
  password         VARCHAR(255) NOT NULL,
  nom              VARCHAR(100),
  expo_push_token  TEXT,
  created_at       TIMESTAMP DEFAULT NOW()
);

-- ─── Produits ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  description TEXT,
  price       DECIMAL(10,2) NOT NULL,
  image_url   TEXT,
  stock       INT DEFAULT 0,
  created_at  TIMESTAMP DEFAULT NOW()
);

-- ─── Paniers ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS carts (
  id         SERIAL PRIMARY KEY,
  user_id    INT REFERENCES users(id)    ON DELETE CASCADE,
  product_id INT REFERENCES products(id) ON DELETE CASCADE,
  quantity   INT DEFAULT 1,
  UNIQUE(user_id, product_id)
);

-- ─── Commandes ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id                SERIAL PRIMARY KEY,
  user_id           INT REFERENCES users(id) ON DELETE SET NULL,
  total             DECIMAL(10,2) NOT NULL,
  status            VARCHAR(50) DEFAULT 'en attente',
  payment_intent_id VARCHAR(255),
  created_at        TIMESTAMP DEFAULT NOW()
);

-- ─── Articles de commande ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
  id         SERIAL PRIMARY KEY,
  order_id   INT REFERENCES orders(id)   ON DELETE CASCADE,
  product_id INT REFERENCES products(id) ON DELETE SET NULL,
  quantity   INT NOT NULL,
  price      DECIMAL(10,2) NOT NULL
);

-- ─── Données de démonstration ─────────────────────────────────────────────────
INSERT INTO products (name, description, price, image_url, stock) VALUES
  ('T-shirt blanc', 'T-shirt en coton bio, coupe unisexe', 19.99,
   'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600', 100),
  ('Jean slim', 'Jean bleu coupe slim, 5 poches', 49.99,
   'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600', 50),
  ('Veste en cuir', 'Veste en cuir véritable, coloris noir', 129.99,
   'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600', 20),
  ('Sneakers blanches', 'Chaussures de sport légères', 79.99,
   'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', 75),
  ('Casquette brodée', 'Casquette ajustable avec broderie', 24.99,
   'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600', 200)
ON CONFLICT DO NOTHING;

-- ─── Index pour les performances ─────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_carts_user_id    ON carts(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id   ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
