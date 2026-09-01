// src/utils/alert.js
//
// Alert.alert de React Native n'est pas implémenté sur le web
// (react-native-web ne l'a jamais ajouté au cœur de la librairie) :
// sur navigateur, un Alert.alert() classique ne s'affiche jamais et
// aucun onPress n'est jamais déclenché. showAlert() garde exactement
// la même signature qu'Alert.alert mais bascule sur window.alert /
// window.confirm côté web, tout en déclenchant les bons callbacks.
import { Alert, Platform } from 'react-native';

export function showAlert(title, message, buttons) {
  if (Platform.OS !== 'web') {
    Alert.alert(title, message, buttons);
    return;
  }

  const list = buttons && buttons.length ? buttons : [{ text: 'OK' }];
  const text = [title, message].filter(Boolean).join('\n\n');

  if (list.length === 1) {
    if (typeof window !== 'undefined') window.alert(text);
    list[0]?.onPress?.();
    return;
  }

  const cancelBtn = list.find(b => b.style === 'cancel') || list[0];
  const actionBtn = list.find(b => b !== cancelBtn) || list[list.length - 1];
  const confirmed = typeof window !== 'undefined' ? window.confirm(text) : true;

  if (confirmed) actionBtn?.onPress?.();
  else cancelBtn?.onPress?.();
}
