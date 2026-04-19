// src/screens/HomeScreen.js
import React, { useEffect, useState, useCallback } from 'react';
import {
  View, FlatList, Text, Image, TouchableOpacity,
  StyleSheet, ActivityIndicator, TextInput, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../config/api';
import { useCart } from '../context/CartContext';

export default function HomeScreen({ navigation }) {
  const { addToCart } = useCart();
  const [products,    setProducts]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [refreshing,  setRefreshing]  = useState(false);
  const [search,      setSearch]      = useState('');
  const [liked,       setLiked]       = useState({});

  const fetchProducts = useCallback(async (q = '') => {
    try {
      const res = await api.get('/products', { params: q ? { search: q } : {} });
      setProducts(res.data);
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const onRefresh = () => { setRefreshing(true); fetchProducts(search); };

  const toggleLike = (id) => setLiked(prev => ({ ...prev, [id]: !prev[id] }));

  const handleAddToCart = async (productId) => {
    try {
      await addToCart(productId, 1);
    } catch (err) {
      console.error(err.message);
    }
  };

  const renderProduct = ({ item }) => (
    <View style={styles.card}>
      {/* Header style Instagram */}
      <View style={styles.cardHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name[0]}</Text>
        </View>
        <Text style={styles.cardHeaderName}>{item.name}</Text>
      </View>

      {/* Image produit */}
      <TouchableOpacity onPress={() => navigation.navigate('ProductDetail', { product: item })}>
        <Image
          source={{ uri: item.image_url }}
          style={styles.image}
          resizeMode="cover"
        />
      </TouchableOpacity>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => toggleLike(item.id)} style={styles.actionBtn}>
          <Ionicons
            name={liked[item.id] ? 'heart' : 'heart-outline'}
            size={26}
            color={liked[item.id] ? '#e0245e' : '#222'}
          />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate('ProductDetail', { product: item })}
          style={styles.actionBtn}
        >
          <Ionicons name="chatbubble-outline" size={24} color="#222" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}>
          <Ionicons name="share-outline" size={24} color="#222" />
        </TouchableOpacity>
        {/* Bouton panier à droite */}
        <TouchableOpacity
          onPress={() => handleAddToCart(item.id)}
          style={[styles.actionBtn, styles.cartBtn]}
        >
          <Ionicons name="cart-outline" size={24} color="#0070f3" />
        </TouchableOpacity>
      </View>

      {/* Infos */}
      <View style={styles.info}>
        <Text style={styles.price}>{parseFloat(item.price).toFixed(2)} €</Text>
        <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
        <Text style={styles.stock}>
          {item.stock > 0 ? `✅ ${item.stock} en stock` : '❌ Rupture de stock'}
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0070f3" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Barre de recherche */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color="#888" style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher un produit..."
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={() => fetchProducts(search)}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => { setSearch(''); fetchProducts(); }}>
            <Ionicons name="close-circle" size={18} color="#888" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderProduct}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <Text style={styles.empty}>Aucun produit trouvé.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#fafafa' },
  center:         { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list:           { paddingBottom: 20 },
  searchBar:      {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', margin: 10, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  searchInput:    { flex: 1, fontSize: 15 },
  card:           {
    marginHorizontal: 10, marginBottom: 18, backgroundColor: '#fff',
    borderRadius: 14, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  cardHeader:     { flexDirection: 'row', alignItems: 'center', padding: 12 },
  avatar:         {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#0070f3', justifyContent: 'center', alignItems: 'center', marginRight: 10,
  },
  avatarText:     { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  cardHeaderName: { fontWeight: '600', fontSize: 14 },
  image:          { width: '100%', height: 280 },
  actions:        { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 10 },
  actionBtn:      { marginRight: 14 },
  cartBtn:        { marginLeft: 'auto', marginRight: 0 },
  info:           { paddingHorizontal: 14, paddingBottom: 14 },
  price:          { fontSize: 18, fontWeight: 'bold', color: '#0070f3' },
  description:    { fontSize: 13, color: '#555', marginTop: 4 },
  stock:          { fontSize: 12, color: '#888', marginTop: 4 },
  empty:          { textAlign: 'center', marginTop: 60, color: '#aaa', fontSize: 16 },
});
