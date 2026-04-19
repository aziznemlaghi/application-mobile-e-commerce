// src/screens/ProfileScreen.js
import React, { useEffect, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/orders/my-orders');
        setOrders(res.data);
      } catch (err) {
        console.error(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleLogout = () => {
    Alert.alert('Déconnexion', 'Voulez-vous vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Déconnexion', style: 'destructive', onPress: logout },
    ]);
  };

  const statusColor = (status) => {
    if (status === 'payée')      return '#22c55e';
    if (status === 'en attente') return '#f59e0b';
    return '#888';
  };

  return (
    <ScrollView style={styles.container}>
      {/* En-tête profil */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.nom?.[0]?.toUpperCase() || '?'}</Text>
        </View>
        <Text style={styles.name}>{user?.nom}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {/* Historique commandes */}
      <Text style={styles.sectionTitle}>Mes commandes</Text>

      {loading ? (
        <ActivityIndicator color="#0070f3" style={{ marginTop: 20 }} />
      ) : orders.length === 0 ? (
        <Text style={styles.empty}>Aucune commande pour l'instant.</Text>
      ) : (
        orders.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <View style={styles.orderHeader}>
              <Text style={styles.orderId}>Commande #{order.id}</Text>
              <View style={[styles.badge, { backgroundColor: statusColor(order.status) + '22' }]}>
                <Text style={[styles.badgeText, { color: statusColor(order.status) }]}>
                  {order.status}
                </Text>
              </View>
            </View>
            <Text style={styles.orderDate}>
              {new Date(order.created_at).toLocaleDateString('fr-FR', {
                day: 'numeric', month: 'long', year: 'numeric',
              })}
            </Text>
            {order.items?.filter(i => i.name).map((item, idx) => (
              <Text key={idx} style={styles.orderItem}>
                • {item.name} × {item.quantity}
              </Text>
            ))}
            <Text style={styles.orderTotal}>Total : {parseFloat(order.total).toFixed(2)} €</Text>
          </View>
        ))
      )}

      {/* Bouton déconnexion */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#e0245e" />
        <Text style={styles.logoutText}>  Se déconnecter</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#fafafa' },
  header:       { backgroundColor: '#0070f3', alignItems: 'center', paddingVertical: 36, paddingHorizontal: 20 },
  avatar:       {
    width: 72, height: 72, borderRadius: 36, backgroundColor: '#fff',
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  avatarText:   { fontSize: 32, fontWeight: 'bold', color: '#0070f3' },
  name:         { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  email:        { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '700', margin: 16, marginBottom: 8 },
  empty:        { textAlign: 'center', color: '#aaa', marginTop: 20 },
  orderCard:    {
    backgroundColor: '#fff', marginHorizontal: 14, marginBottom: 12,
    borderRadius: 12, padding: 14,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  orderHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  orderId:      { fontWeight: '700', fontSize: 14 },
  badge:        { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  badgeText:    { fontSize: 12, fontWeight: '600' },
  orderDate:    { fontSize: 12, color: '#888', marginBottom: 8 },
  orderItem:    { fontSize: 13, color: '#555', marginBottom: 2 },
  orderTotal:   { fontWeight: '700', color: '#0070f3', marginTop: 8 },
  logoutBtn:    {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    margin: 20, padding: 14, borderRadius: 12,
    borderWidth: 1, borderColor: '#e0245e',
  },
  logoutText:   { color: '#e0245e', fontSize: 15, fontWeight: '600' },
});
