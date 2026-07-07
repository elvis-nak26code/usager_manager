// src/services/api.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'http://192.168.11.101:8080/api';

// ---------- helpers ----------

async function getToken() {
  return await AsyncStorage.getItem('token');
}

async function authHeaders() {
  const token = await getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse(res) {
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  if (!res.ok) {
    const message =
      (data && (data.message || data.error)) ||
      `Erreur ${res.status}`;
    throw new Error(message);
  }
  return data;
}

// ---------- AUTH ----------

export async function login(email, motDePasse) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, motDePasse }),
  });
  return handleResponse(res);
}

export async function inscription(payload) {
  const res = await fetch(`${BASE_URL}/auth/inscription`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, typeUtilisateur: 'USAGER' }),
  });
  return handleResponse(res);
}

// ---------- MON COMPTE ----------

export async function getMesDonnees() {
  const headers = await authHeaders();
  const res = await fetch(`${BASE_URL}/mon-compte/donnees`, { headers });
  return handleResponse(res);
}

export async function getMesDemandes() {
  const headers = await authHeaders();
  const res = await fetch(`${BASE_URL}/mon-compte/demandes`, { headers });
  return handleResponse(res);
}

// ---------- DEMANDES ----------

export async function soumettreDemandeModification(payload) {
  const headers = await authHeaders();
  const res = await fetch(`${BASE_URL}/demandes`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function soumettreDemandeSupression(payload) {
  const headers = await authHeaders();
  const res = await fetch(`${BASE_URL}/demandes`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

// ---------- NOTIFICATIONS ----------

export async function getMesNotifications(userId) {
  const headers = await authHeaders();
  const res = await fetch(`${BASE_URL}/notifications/${userId}`, { headers });
  return handleResponse(res);
}

export async function getNotifsNonLues(userId) {
  const headers = await authHeaders();
  const res = await fetch(`${BASE_URL}/notifications/${userId}/non-lues`, { headers });
  return handleResponse(res);
}

export async function marquerNotifLue(notifId) {
  const headers = await authHeaders();
  const res = await fetch(`${BASE_URL}/notifications/${notifId}/lire`, {
    method: 'PATCH',
    headers,
  });
  return handleResponse(res);
}

export async function marquerToutesLues(userId) {
  const headers = await authHeaders();
  const res = await fetch(`${BASE_URL}/notifications/${userId}/lire-tout`, {
    method: 'PATCH',
    headers,
  });
  // 204 No Content — pas de body à parser
  if (!res.ok) throw new Error(`Erreur ${res.status}`);
}

// ---------- SESSION ----------

export async function saveSession(authData) {
  await AsyncStorage.setItem('token', authData.token);
  await AsyncStorage.setItem('user', JSON.stringify(authData));
}

export async function getSession() {
  const user = await AsyncStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

export async function clearSession() {
  await AsyncStorage.removeItem('token');
  await AsyncStorage.removeItem('user');
}