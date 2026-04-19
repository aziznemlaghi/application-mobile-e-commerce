// src/screens/CartScreen.js
import React, { useEffect } from 'react';
import {
  View, Text, FlatList, Image, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';

export default function CartScreen({ navigation }) {
  const { cartItems, loading, total, fetchCart, removeFromCart, updateQuantity } = useCart();

  useEffect(() => { fetchCart(); }, []);

  const handleRemove = (productId, name) => {
    Alert.alert('Retirer', `Retirer "${name}" du panier ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Retirer', style: 'destructive', onPress: () => removeFromCart(productId) },
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <Image source={{ uri: item.image_url }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.price}>{parseFloat(item.price).toFixed(2)} €</Text>
        <View style={styles.qtyRow}>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => updateQuantity(item.product_id, item.quantity - 1)}
          >
            <Ionicons name="remove" size={16} color="#0070f3" />
          </TouchableOpacity>
          <Text style={styles.qty}>{item.quantity}</Text>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => updateQuantity(item.product_id, item.quantity + 1)}
          >
            <Ionicons name="add" size={16} color="#0070f3" />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.right}>
        <Text style={styles.subtotal}>{(item.price * item.quantity).toFixed(2)} €</Text>
        <TouchableOpacity onPress={() => handleRemove(item.product_id, item.name)}>
          <Ionicons name="trash-outline" size={22} color="#e0245e" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#0070f3" /></View>;

  return (
    <View style={styles.container}>
      {cartItems.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="cart-outline" size={80} color="#ddd" />
          <Text style={styles.emptyText}>Votre panier est vide</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Accueil')}>
            <Text style={styles.emptyLink}>Parcourir les produits →</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={cartItems}
            keyExtractor={(item) => item.product_id.toString()}
            renderItem={renderItem}
            contentContainerStyle={{ padding: 14 }}
          />
          {/* Récapitulatif */}
          <View style={styles.footer}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalAmount}>{total.toFixed(2)} €</Text>
            </View>
            <TouchableOpacity
              style={styles.checkoutBtn}
              onPress={() => navigation.navigate('Payment', { total })}
            >
              <Text style={styles.checkoutText}>Passer la commande</Text>
              <Ionicons name="arrow-forward" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: '#fafafa' },
  center:        { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty:         { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText:     { fontSize: 18, color: '#aaa', marginTop: 16 },
  emptyLink:     { color: '#0070f3', marginTop: 10, fontSize: 15 },
  item:          {
    flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12,
    marginBottom: 12, padding: 10,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  image:         { width: 80, height: 80, borderRadius: 8 },
  info:          { flex: 1, marginLeft: 12 },
  name:          { fontSize: 14, fontWeight: '600' },
  price:         { fontSize: 13, color: '#888', marginTop: 4 },
  qtyRow:        { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  qtyBtn:        {
    width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: '#0070f3',
    justifyContent: 'center', alignItems: 'center',
  },
  qty:           { marginHorizontal: 12, fontSize: 15, fontWeight: '600' },
  right:         { justifyContent: 'space-between', alignItems: 'flex-end', paddingLeft: 8 },
  subtotal:      { fontSize: 15, fontWeight: '700', color: '#0070f3' },
  footer:        {
    backgroundColor: '#fff', padding: 20,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 10,
  },
  totalRow:      { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  totalLabel:    { fontSize: 18, fontWeight: '600' },
  totalAmount:   { fontSize: 22, fontWeight: 'bold', color: '#0070f3' },
  checkoutBtn:   {
    backgroundColor: '#0070f3', padding: 16, borderRadius: 12,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8,
  },
  checkoutText:  { color: '#fff', fontSize: 16, fontWeight: '600' },
});
