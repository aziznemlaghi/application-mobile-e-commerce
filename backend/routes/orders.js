const express = require('express');
const pool    = require('../db');
const auth    = require('../middleware/auth');
const stripe  = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { Expo } = require('expo-server-sdk');

const router = express.Router();
const expo   = new Expo();

// ─── Helper : envoyer une notification push ───────────────────────────────────
async function sendPushNotification(expoPushToken, title, body) {
  if (!expoPushToken || !Expo.isExpoPushToken(expoPushToken)) return;
  try {
    await expo.sendPushNotificationsAsync([{
      to: expoPushToken,
      sound: 'default',
      title,
      body,
      data: {},
    }]);
  } catch (err) {
    console.error('Erreur notification push:', err);
  }
}

// ─── Créer une intention de paiement ─────────────────────────────────────────
router.post('/create-payment-intent', auth, async (req, res) => {
  try {
    // Récupérer le panier
    const cart = await pool.query(
      `SELECT c.product_id, c.quantity, p.price, p.name, p.stock
       FROM carts c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = $1`,
      [req.userId]
    );

    if (cart.rows.length === 0) {
      return res.status(400).json({ error: 'Panier vide' });
    }

    // Vérifier le stock
    for (const item of cart.rows) {
      if (item.stock < item.quantity) {
        return res.status(400).json({ error: `Stock insuffisant pour : ${item.name}` });
      }
    }

    // Calculer le total
    const total = cart.rows.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Créer l'intention de paiement Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(total * 100), // en centimes
      currency: 'eur',
      metadata: { userId: String(req.userId) },
    });

    // Enregistrer la commande (statut : en attente)
    const order = await pool.query(
      'INSERT INTO orders (user_id, total, payment_intent_id) VALUES ($1, $2, $3) RETURNING id',
      [req.userId, total, paymentIntent.id]
    );

    // Enregistrer les articles
    for (const item of cart.rows) {
      await pool.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
        [order.rows[0].id, item.product_id, item.quantity, item.price]
      );
    }

    // Vider le panier
    await pool.query('DELETE FROM carts WHERE user_id = $1', [req.userId]);

    res.json({ clientSecret: paymentIntent.client_secret, orderId: order.rows[0].id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Historique des commandes ─────────────────────────────────────────────────
router.get('/my-orders', auth, async (req, res) => {
  try {
    const orders = await pool.query(
      `SELECT o.id, o.total, o.status, o.created_at,
              json_agg(json_build_object(
                'product_id', oi.product_id,
                'name', p.name,
                'quantity', oi.quantity,
                'price', oi.price,
                'image_url', p.image_url
              )) AS items
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       LEFT JOIN products p     ON p.id = oi.product_id
       WHERE o.user_id = $1
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [req.userId]
    );
    res.json(orders.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Webhook Stripe ───────────────────────────────────────────────────────────
// Note : ce endpoint reçoit le body brut (configuré dans server.js)
router.post('/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature invalide:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;

    // Mettre à jour le statut de la commande
    await pool.query(
      'UPDATE orders SET status = $1 WHERE payment_intent_id = $2',
      ['payée', paymentIntent.id]
    );

    // Récupérer le token push de l'utilisateur
    const userId = paymentIntent.metadata.userId;
    if (userId) {
      const userResult = await pool.query(
        'SELECT expo_push_token FROM users WHERE id = $1',
        [userId]
      );
      if (userResult.rows.length > 0) {
        await sendPushNotification(
          userResult.rows[0].expo_push_token,
          '✅ Commande confirmée !',
          'Votre paiement a été accepté. Merci pour votre achat !'
        );
      }
    }
  }

  res.json({ received: true });
});

module.exports = router;
