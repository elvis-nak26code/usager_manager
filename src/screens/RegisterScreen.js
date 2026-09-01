// src/screens/RegisterScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, KeyboardAvoidingView,
  Platform, ActivityIndicator,
} from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { COLORS, RADIUS, SHADOW } from '../theme';
import { inscription } from '../services/api';
import { showAlert } from '../utils/alert';

function IconArrowLeft() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path d="M19 12H5M12 19l-7-7 7-7" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}
function IconUser() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="4" stroke={COLORS.accent} strokeWidth="2"/>
      <Path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke={COLORS.accent} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconShield() {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2L4 6v6c0 5.5 3.5 10 8 12 4.5-2 8-6.5 8-12V6L12 2z" stroke={COLORS.blue} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}

function Field({ label, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={s.fieldGroup}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        style={[s.input, focused && s.inputFocused]}
        placeholderTextColor={COLORS.textMuted}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...props}
      />
    </View>
  );
}

function Section({ icon, title }) {
  return (
    <View style={s.sectionHeader}>
      <View style={s.sectionIconWrap}>{icon}</View>
      <Text style={s.sectionTitle}>{title}</Text>
    </View>
  );
}

export default function RegisterScreen({ navigation }) {
  const [form, setForm] = useState({
    nom: '', prenom: '', email: '',
    telephone: '',
    motDePasse: '', confirmPwd: '',
  });
  const [loading, setLoading] = useState(false);
  function set(key) { return (val) => setForm(f => ({ ...f, [key]: val })); }

  async function handleSubmit() {
    const { nom, prenom, email, motDePasse, confirmPwd } = form;
    if (!nom || !prenom || !email || !motDePasse) {
      showAlert('Champs requis', 'Nom, prénom, e-mail et mot de passe sont obligatoires.');
      return;
    }
    if (motDePasse !== confirmPwd) {
      showAlert('Erreur', 'Les mots de passe ne correspondent pas.');
      return;
    }
    try {
      setLoading(true);
      const { confirmPwd: _, ...payload } = form;
      await inscription(payload);
      showAlert(
        'Inscription réussie',
        'Votre compte est en attente de validation par l\'administrateur SOFITEX.',
        [{ text: 'Retour connexion', onPress: () => navigation.replace('Login') }],
      );
    } catch (e) {
      const msg = e.message || 'Une erreur est survenue.';
      showAlert('Inscription impossible', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.flex}>
        <View style={s.content}>

          <View style={s.hero}>
            <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
              <IconArrowLeft />
              <Text style={s.backText}>Retour</Text>
            </TouchableOpacity>
            <Text style={s.brand}>SOFITEX</Text>
            <Text style={s.tagline}>Créer un compte</Text>
          </View>

          <View style={s.card}>
            <Text style={s.cardTitle}>Inscription</Text>

            <Section icon={<IconUser />} title="Informations personnelles" />
            <View style={s.row}>
              <View style={s.half}><Field label="Nom *" placeholder="OUEDRAOGO" value={form.nom} onChangeText={set('nom')} autoCapitalize="characters" /></View>
              <View style={s.half}><Field label="Prénom *" placeholder="Idrissa" value={form.prenom} onChangeText={set('prenom')} /></View>
            </View>
            <Field label="E-mail *" placeholder="idrissa@email.com" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" />
            <Field label="Téléphone" placeholder="+226 70 00 00 00" value={form.telephone} onChangeText={set('telephone')} keyboardType="phone-pad" />

            <Section icon={<IconShield />} title="Sécurité" />
            <View style={s.row}>
              <View style={s.half}><Field label="Mot de passe *" placeholder="••••••••" value={form.motDePasse} onChangeText={set('motDePasse')} secureTextEntry autoCapitalize="none" /></View>
              <View style={s.half}><Field label="Confirmer *" placeholder="••••••••" value={form.confirmPwd} onChangeText={set('confirmPwd')} secureTextEntry autoCapitalize="none" /></View>
            </View>

            <View style={s.legalBox}>
              <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" style={{ marginTop: 1 }}>
                <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke={COLORS.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </Svg>
              <Text style={s.legalText}>
                Conforme à la loi burkinabè n°001-2021/AN sur la protection des données personnelles.
              </Text>
            </View>

            <TouchableOpacity
              style={[s.btnPrimary, loading && s.btnDisabled]}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading
                ? <ActivityIndicator color={COLORS.white} />
                : <Text style={s.btnPrimaryText}>Créer un compte</Text>
              }
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.primary },
  flex: { flex: 1 },
  content: { flex: 1, justifyContent: 'center', paddingVertical: 10 },

  hero: { paddingHorizontal: 22, paddingBottom: 14 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  backText: { color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: '600' },
  brand: { fontSize: 20, fontWeight: '800', color: COLORS.white, letterSpacing: 2 },
  tagline: { fontSize: 12.5, color: 'rgba(255,255,255,0.55)', marginTop: 3 },

  card: { marginHorizontal: 16, backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: 20, ...SHADOW.md },
  cardTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 12 },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4, marginBottom: 10 },
  sectionIconWrap: { width: 24, height: 24, borderRadius: 7, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.6 },

  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },

  fieldGroup: { marginBottom: 10 },
  label: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 5, textTransform: 'uppercase', letterSpacing: 0.4 },
  input: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md,
    paddingHorizontal: 12, paddingVertical: 10,
    fontSize: 14, color: COLORS.textPrimary, backgroundColor: COLORS.background,
  },
  inputFocused: { borderColor: COLORS.accent, backgroundColor: COLORS.white },

  legalBox: {
    flexDirection: 'row', gap: 9, alignItems: 'flex-start',
    backgroundColor: COLORS.accentMuted, borderRadius: RADIUS.md,
    padding: 11, marginVertical: 12,
    borderLeftWidth: 3, borderLeftColor: COLORS.accent,
  },
  legalText: { flex: 1, fontSize: 11, color: COLORS.textSecondary, lineHeight: 15 },

  btnPrimary: {
    backgroundColor: COLORS.accent, borderRadius: RADIUS.md,
    paddingVertical: 14, alignItems: 'center', marginTop: 2,
  },
  btnDisabled: { opacity: 0.55 },
  btnPrimaryText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
});
