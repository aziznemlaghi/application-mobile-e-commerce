// App.js
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StripeProvider } from '@stripe/stripe-react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, View } from 'react-native';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { CartProvider, useCart } from './src/context/CartContext';

import LoginScreen        from './src/screens/LoginScreen';
import RegisterScreen     from './src/screens/RegisterScreen';
import HomeScreen         from './src/screens/HomeScreen';
import ProductDetailScreen from './src/screens/ProductDetailScreen';
import CartScreen         from './src/screens/CartScreen';
import PaymentScreen      from './src/screens/PaymentScreen';
import ProfileScreen      from './src/screens/ProfileScreen';

import { registerForPushNotifications } from './src/utils/notifications';

// ⚠️ Remplacer par votre clé publishable Stripe (pk_test_...)
const STRIPE_PUBLISHABLE_KEY = 'pk_test_VOTRE_CLE_STRIPE';

const Stack = createStackNavigator();
const Tab   = createBottomTabNavigator();

// ─── Stack Accueil ───────────────────────────────────────────────────────────
function HomeStack() {
  return (
    <Stack.Navigator
      screenOptions={{ headerStyle: { backgroundColor: '#0070f3' }, headerTintColor: '#fff', headerTitleStyle: { fontWeight: 'bold' } }}
    >
      <Stack.Screen name="Home"          component={HomeScreen}          options={{ title: 'SocialShop 🛍️' }} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: 'Détail produit' }} />
    </Stack.Navigator>
  );
}

// ─── Stack Panier ────────────────────────────────────────────────────────────
function CartStack() {
  return (
    <Stack.Navigator
      screenOptions={{ headerStyle: { backgroundColor: '#0070f3' }, headerTintColor: '#fff', headerTitleStyle: { fontWeight: 'bold' } }}
    >
      <Stack.Screen name="Cart"    component={CartScreen}    options={{ title: 'Mon panier' }} />
      <Stack.Screen name="Payment" component={PaymentScreen} options={{ title: 'Paiement sécurisé' }} />
    </Stack.Navigator>
  );
}

// ─── Tabs principales ────────────────────────────────────────────────────────
function MainTabs() {
  const { cartItems } = useCart();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor:   '#0070f3',
        tabBarInactiveTintColor: '#aaa',
        tabBarStyle: { paddingBottom: 6, height: 58 },
        tabBarIcon: ({ color, size, focused }) => {
          const icons = {
            Accueil: focused ? 'home'         : 'home-outline',
            Panier:  focused ? 'cart'         : 'cart-outline',
            Profil:  focused ? 'person'       : 'person-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
        tabBarBadge: route.name === 'Panier' && cartItems.length > 0
          ? cartItems.length
          : undefined,
      })}
    >
      <Tab.Screen name="Accueil" component={HomeStack}  />
      <Tab.Screen name="Panier"  component={CartStack}  />
      <Tab.Screen name="Profil"  component={ProfileScreen}
        options={{ headerShown: true, headerTitle: 'Mon profil',
          headerStyle: { backgroundColor: '#0070f3' }, headerTintColor: '#fff' }}
      />
    </Tab.Navigator>
  );
}

// ─── Racine : auth ou app ────────────────────────────────────────────────────
function RootNavigator() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (user) registerForPushNotifications();
  }, [user]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0070f3" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <Stack.Screen name="Main" component={MainTabs} />
      ) : (
        <>
          <Stack.Screen name="Login"    component={LoginScreen}    />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

// ─── App principale ──────────────────────────────────────────────────────────
export default function App() {
  return (
    <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
      <AuthProvider>
        <CartProvider>
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        </CartProvider>
      </AuthProvider>
    </StripeProvider>
  );
}
