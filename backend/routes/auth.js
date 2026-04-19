const express = require('express');
const bcrypt  = require('bcrypt');
const jwt     = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const pool    = require('../db');

const router = express.Router();

// ─── Inscription ─────────────────────────────────────────────────────────────
router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Email invalide'),
    body('password').isLength({ min: 6 }).withMessage('Mot de passe : 6 caractères minimum'),
    body('nom').notEmpty().withMessage('Le nom est requis'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const { email, password, nom } = req.body;

      // Vérifier si l'email est déjà utilisé
      const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
      if (existing.rows.length > 0) {
        return res.status(409).json({ error: 'Cet email est déjà utilisé' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const result = await pool.query(
        'INSERT INTO users (email, password, nom) VALUES ($1, $2, $3) RETURNING id, email, nom',
        [email, hashedPassword, nom]
      );
      const user  = result.rows[0];
      const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
      res.status(201).json({ token, user });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erreur lors de la création du compte' });
    }
  }
);

// ─── Connexion ───────────────────────────────────────────────────────────────
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Email invalide'),
    body('password').notEmpty().withMessage('Mot de passe requis'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const { email, password } = req.body;
      const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      if (result.rows.length === 0) {
        return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
      }
      const user  = result.rows[0];
      const valid = await bcrypt.compare(password, user.password);
      if (!valid) return res.status(401).json({ error: 'Email ou mot de passe incorrect' });

      const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
      res.json({
        token,
        user: { id: user.id, email: user.email, nom: user.nom },
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erreur lors de la connexion' });
    }
  }
);

// ─── Mettre à jour le token push Expo ────────────────────────────────────────
const auth = require('../middleware/auth');
router.put('/push-token', auth, async (req, res) => {
  try {
    const { expoPushToken } = req.body;
    await pool.query('UPDATE users SET expo_push_token = $1 WHERE id = $2', [
      expoPushToken,
      req.userId,
    ]);
    res.json({ message: 'Token push mis à jour' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
