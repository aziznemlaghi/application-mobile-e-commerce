// src/utils/notifications.js
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import api from '../config/api';

// Configurer le comportement des notifications (afficher même si app ouverte)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge:  true,
  }),
});

/**
 * Demander la permission et enregistrer le token Expo Push sur le serveur.
 * À appeler après la connexion de l'utilisateur.
 */
export async function registerForPushNotifications() {
  try {
    // Vérifier/demander la permission
    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;

    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Permission notifications refusée');
      return null;
    }

    // Sur Android, créer le canal
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Défaut',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#0070f3',
      });
    }

    // Récupérer le token Expo Push
    const tokenData = await Notifications.getExpoPushTokenAsync();
    const expoPushToken = tokenData.data;
    console.log('Expo Push Token:', expoPushToken);

    // Envoyer au backend
    await api.put('/auth/push-token', { expoPushToken });
    return expoPushToken;
  } catch (err) {
    console.error('registerForPushNotifications:', err.message);
    return null;
  }
}
