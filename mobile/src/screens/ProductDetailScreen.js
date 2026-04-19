// src/screens/ProductDetailScreen.js
import React, { useState } from 'react';
import {
  View, Text, Image, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';

export default function ProductDetailScreen({ route, navigation }) {
  const { product } = route.params;
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [loading,  setLoading]  = useState(false);

  const handleAddToCart = async () => {
    if (product.stock < 1) return Alert.alert('Rupture de stock');
    try {
      setLoading(true);
      await addToCart(product.id, quantity);
      Alert.alert('✅ Ajouté', `${product.name} ajouté au panier !`, [
        { text: 'Continuer', style: 'cancel' },
        { text: 'Voir le panier', onPress: () => navigation.navigate('Panier') },
      ]);
    } catch (err) {
      Alert.alert('Erreur', err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: product.image_url }} style={styles.image} resizeMode="cover" />

      <View style={styles.body}>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.price}>{parseFloat(product.price).toFixed(2)} €</Text>

        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>{product.description || 'Aucune description disponible.'}</Text>

        <Text style={styles.stock}>
          {product.stock > 0 ? `✅ ${product.stock} articles en stock` : '❌ Rupture de stock'}
        </Text>

        {/* Sélecteur de quantité */}
        <Text style={styles.sectionTitle}>Quantité</Text>
        <View style={styles.qtyRow}>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => setQuantity(q => Math.max(1, q - 1))}
          >
            <Ionicons name="remove" size={20} color="#0070f3" />
          </TouchableOpacity>
          <Text style={styles.qtyText}>{quantity}</Text>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => setQuantity(q => Math.min(product.stock, q + 1))}
          >
            <Ionicons name="add" size={20} color="#0070f3" />
          </TouchableOpacity>
        </View>

        <Text style={styles.subtotal}>
          Sous-total : {(parseFloat(product.price) * quantity).toFixed(2)} €
        </Text>

        <TouchableOpacity
          style={[styles.addBtn, product.stock < 1 && styles.addBtnDisabled]}
          onPress={handleAddToCart}
          disabled={loading || product.stock < 1}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <><Ionicons name="cart" size={20} color="#fff" />
               <Text style={styles.addBtnText}>  Ajouter au panier</Text></>
          }
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#fff' },
  image:        { width: '100%', height: 320 },
  body:         { padding: 20 },
  name:         { fontSize: 22, fontWeight: 'bold', marginBottom: 6 },
  price:        { fontSize: 24, color: '#0070f3', fontWeight: '700', marginBottom: 16 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#888', marginTop: 16, marginBottom: 6, textTransform: 'uppercase' },
  description:  { fontSize: 15, color: '#444', lineHeight: 22 },
  stock:        { fontSize: 13, marginTop: 12 },
  qtyRow:       { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  qtyBtn:       {
    width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: '#0070f3',
    justifyContent: 'center', alignItems: 'center',
  },
  qtyText:      { fontSize: 18, fontWeight: '600', marginHorizontal: 20 },
  subtotal:     { fontSize: 15, color: '#555', marginBottom: 20 },
  addBtn:       {
    backgroundColor: '#0070f3', padding: 16, borderRadius: 12,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
  },
  addBtnDisabled: { backgroundColor: '#ccc' },
  addBtnText:   { color: '#fff', fontSize: 16, fontWeight: '600' },
});
