// src/screens/LoginScreen.js

import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, KeyboardAvoidingView,
  Platform, ActivityIndicator,
  StatusBar,
} from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { COLORS, RADIUS, SHADOW } from '../theme';
import { login, saveSession } from '../services/api';
import { showAlert } from '../utils/alert';

function IconLeaf() {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill={COLORS.accentLight} opacity={0.3}/>
      <Path d="M17 8c-3 0-6 2-7 5 1-1 2.5-1.5 4-1 .5-1.5 1.5-2.5 3-4z" fill={COLORS.accentLight}/>
      <Path d="M7 17c0-3 2-6 5-7-1 1-1.5 2.5-1 4-1.5.5-2.5 1.5-4 3z" fill={COLORS.accent}/>
    </Svg>
  );
}

function IconMail() {
  return (
    <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="5" width="18" height="14" rx="2" stroke={COLORS.textMuted} strokeWidth="1.8"/>
      <Path d="M3 7l9 6 9-6" stroke={COLORS.textMuted} strokeWidth="1.8" strokeLinecap="round"/>
    </Svg>
  );
}

function IconLock() {
  return (
    <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
      <Rect x="5" y="11" width="14" height="10" rx="2" stroke={COLORS.textMuted} strokeWidth="1.8"/>
      <Path d="M8 11V7a4 4 0 018 0v4" stroke={COLORS.textMuted} strokeWidth="1.8" strokeLinecap="round"/>
      <Circle cx="12" cy="16" r="1.5" fill={COLORS.textMuted}/>
    </Svg>
  );
}

function IconEye({ open }) {
  return open ? (
    <Svg width={19} height={19} viewBox="0 0 24 24" fill="none">
      <Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" stroke={COLORS.textMuted} strokeWidth="1.8"/>
      <Circle cx="12" cy="12" r="3" stroke={COLORS.textMuted} strokeWidth="1.8"/>
    </Svg>
  ) : (
    <Svg width={19} height={19} viewBox="0 0 24 24" fill="none">
      <Path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19M1 1l22 22" stroke={COLORS.textMuted} strokeWidth="1.8" strokeLinecap="round"/>
    </Svg>
  );
}

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(null);

  async function handleLogin() {
    if (!email.trim() || !motDePasse.trim()) {
      showAlert('Champs requis', 'Veuillez renseigner votre e-mail et mot de passe.');
      return;
    }
    try {
      setLoading(true);
      const data = await login(email.trim(), motDePasse);
      await saveSession(data);
      if (data.role !== 'ROLE_USAGER') {
        showAlert('Accès réservé', 'Cette application est réservée aux usagers SOFITEX.');
        return;
      }
      navigation.replace('Home');
    } catch (e) {
      showAlert('Connexion échouée', e.message || 'Identifiants incorrects.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} translucent={false} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.flex}>
        <View style={s.content}>

          <View style={s.hero}>
            <View style={s.logoWrap}>
              <IconLeaf />
            </View>
            <Text style={s.brand}>SOFITEX</Text>
            <Text style={s.tagline}>Espace données personnelles</Text>
          </View>

          <View style={s.card}>
            <Text style={s.cardTitle}>Connexion</Text>
            <Text style={s.cardSub}>Accédez à vos données collectées par SOFITEX</Text>

            <View style={s.field}>
              <Text style={s.label}>Adresse e-mail</Text>
              <View style={[s.inputRow, focused === 'email' && s.inputFocused]}>
                <View style={s.inputIcon}><IconMail /></View>
                <TextInput
                  style={s.input}
                  placeholder="votre@email.com"
                  placeholderTextColor={COLORS.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                />
              </View>
            </View>

            <View style={s.field}>
              <Text style={s.label}>Mot de passe</Text>
              <View style={[s.inputRow, focused === 'pwd' && s.inputFocused]}>
                <View style={s.inputIcon}><IconLock /></View>
                <TextInput
                  style={s.input}
                  placeholder="••••••••"
                  placeholderTextColor={COLORS.textMuted}
                  value={motDePasse}
                  onChangeText={setMotDePasse}
                  secureTextEntry={!showPwd}
                  autoCapitalize="none"
                  onFocus={() => setFocused('pwd')}
                  onBlur={() => setFocused(null)}
                />
                <TouchableOpacity style={s.eyeBtn} onPress={() => setShowPwd(v => !v)}>
                  <IconEye open={showPwd} />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[s.btnPrimary, loading && s.btnDisabled]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading
                ? <ActivityIndicator color={COLORS.white} />
                : <Text style={s.btnPrimaryText}>Se connecter</Text>
              }
            </TouchableOpacity>

            <View style={s.divider}>
              <View style={s.divLine} />
              <Text style={s.divText}>Pas encore de compte ?</Text>
              <View style={s.divLine} />
            </View>

            <TouchableOpacity style={s.btnOutline} onPress={() => navigation.navigate('Register')} activeOpacity={0.85}>
              <Text style={s.btnOutlineText}>Créer un compte</Text>
            </TouchableOpacity>
          </View>

          <Text style={s.footer}>SOFITEX · Loi n°001-2021/AN · Protection des données personnelles</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  flex: { flex: 1 },
  content: { flex: 1, justifyContent: 'center', paddingVertical: 12 },

  hero: { alignItems: 'center', paddingBottom: 20 },
  logoWrap: {
    width: 56, height: 56, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  brand: { fontSize: 24, fontWeight: '800', color: COLORS.white, letterSpacing: 2 },
  tagline: { fontSize: 12, color: 'rgba(255,255,255,0.55)', marginTop: 4, letterSpacing: 0.3 },

  card: {
    marginHorizontal: 16,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 22,
    ...SHADOW.md,
  },
  cardTitle: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  cardSub: { fontSize: 12.5, color: COLORS.textMuted, marginBottom: 18, lineHeight: 17 },

  field: { marginBottom: 14 },
  label: { fontSize: 11.5, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, backgroundColor: COLORS.background,
  },
  inputFocused: { borderColor: COLORS.accent, backgroundColor: COLORS.white },
  inputIcon: { paddingHorizontal: 13 },
  input: { flex: 1, paddingVertical: 11, fontSize: 15, color: COLORS.textPrimary },
  eyeBtn: { paddingHorizontal: 13, paddingVertical: 11 },

  btnPrimary: {
    backgroundColor: COLORS.accent, borderRadius: RADIUS.md,
    paddingVertical: 14, alignItems: 'center', marginTop: 2,
  },
  btnDisabled: { opacity: 0.55 },
  btnPrimaryText: { color: COLORS.white, fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },

  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 16, gap: 10 },
  divLine: { flex: 1, height: 1, backgroundColor: COLORS.borderLight },
  divText: { fontSize: 11.5, color: COLORS.textMuted },

  btnOutline: {
    borderWidth: 1.5, borderColor: COLORS.accent,
    borderRadius: RADIUS.md, paddingVertical: 13, alignItems: 'center',
  },
  btnOutlineText: { color: COLORS.accent, fontSize: 15, fontWeight: '600' },

  footer: { textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 10.5, marginTop: 18, paddingHorizontal: 24, lineHeight: 15 },
});
