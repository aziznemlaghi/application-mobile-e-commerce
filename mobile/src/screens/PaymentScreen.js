// src/screens/PaymentScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useStripe } from '@stripe/stripe-react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../config/api';
import { useCart } from '../context/CartContext';

export default function PaymentScreen({ route, navigation }) {
  const total = route.params?.total ?? 0;
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const { clearCart } = useCart();
  const [loading,   setLoading]   = useState(false);
  const [ready,     setReady]     = useState(false);
  const [clientSecret, setClientSecret] = useState(null);

  // Pré-charger la PaymentSheet dès l'arrivée sur l'écran
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await api.post('/orders/create-payment-intent');
        const { clientSecret } = res.data;
        setClientSecret(clientSecret);

        const { error } = await initPaymentSheet({
          paymentIntentClientSecret: clientSecret,
          merchantDisplayName: 'SocialShop',
          style: 'automatic',
        });
        if (!error) setReady(true);
        else Alert.alert('Erreur Stripe', error.message);
      } catch (err) {
        Alert.alert('Erreur', err.response?.data?.error || err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handlePay = async () => {
    try {
      setLoading(true);
      const { error } = await presentPaymentSheet();
      if (error) {
        Alert.alert('Paiement annulé', error.message);
      } else {
        clearCart();
        Alert.alert(
          '✅ Commande confirmée !',
          'Votre paiement a été accepté. Merci pour votre achat !',
          [{ text: 'Retour à l\'accueil', onPress: () => navigation.navigate('Accueil') }]
        );
      }
    } catch (err) {
      Alert.alert('Erreur', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Ionicons name="shield-checkmark-outline" size={48} color="#0070f3" style={styles.icon} />
        <Text style={styles.title}>Paiement sécurisé</Text>
        <Text style={styles.subtitle}>Propulsé par Stripe</Text>

        <View style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.rowLabel}>Sous-total</Text>
          <Text style={styles.rowValue}>{total.toFixed(2)} €</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Livraison</Text>
          <Text style={styles.rowValue}>Gratuite</Text>
        </View>
        <View style={[styles.row, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{total.toFixed(2)} €</Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.hint}>
          🔒 Vos données bancaires sont chiffrées et ne transitent pas par nos serveurs.
        </Text>

        <TouchableOpacity
          style={[styles.btn, (!ready || loading) && styles.btnDisabled]}
          onPress={handlePay}
          disabled={!ready || loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <><Ionicons name="card-outline" size={20} color="#fff" />
               <Text style={styles.btnText}>  Payer {total.toFixed(2)} €</Text></>
          }
        </TouchableOpacity>

        <Text style={styles.testHint}>
          Mode test — utilisez la carte : 4242 4242 4242 4242
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: '#f0f4f8', justifyContent: 'center', padding: 20 },
  card:       {
    backgroundColor: '#fff', borderRadius: 16, padding: 24,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
  },
  icon:       { alignSelf: 'center', marginBottom: 10 },
  title:      { fontSize: 22, fontWeight: 'bold', textAlign: 'center' },
  subtitle:   { fontSize: 13, color: '#888', textAlign: 'center', marginBottom: 20 },
  divider:    { height: 1, backgroundColor: '#f0f0f0', marginVertical: 16 },
  row:        { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  rowLabel:   { fontSize: 15, color: '#666' },
  rowValue:   { fontSize: 15 },
  totalRow:   { marginTop: 4 },
  totalLabel: { fontSize: 17, fontWeight: '700' },
  totalValue: { fontSize: 20, fontWeight: 'bold', color: '#0070f3' },
  hint:       { fontSize: 12, color: '#888', textAlign: 'center', marginBottom: 20, lineHeight: 18 },
  btn:        {
    backgroundColor: '#0070f3', padding: 16, borderRadius: 12,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
  },
  btnDisabled: { backgroundColor: '#aac8f5' },
  btnText:    { color: '#fff', fontSize: 16, fontWeight: '600' },
  testHint:   { fontSize: 11, color: '#aaa', textAlign: 'center', marginTop: 12 },
});
