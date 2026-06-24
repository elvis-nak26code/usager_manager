// src/screens/RegisterScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, KeyboardAvoidingView,
  Platform, ActivityIndicator, Alert, ScrollView,
} from 'react-native';
import Svg, { Path, Circle, Polyline, Line } from 'react-native-svg';
import { COLORS, RADIUS, SHADOW } from '../theme';
import { inscription } from '../services/api';

function IconArrowLeft() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M19 12H5M12 19l-7-7 7-7" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}
function IconUser() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="4" stroke={COLORS.accent} strokeWidth="2"/>
      <Path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke={COLORS.accent} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconShield() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2L4 6v6c0 5.5 3.5 10 8 12 4.5-2 8-6.5 8-12V6L12 2z" stroke={COLORS.blue} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}
function IconMessage() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke={COLORS.orange} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}

function Field({ label, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={s.fieldGroup}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        style={[s.input, focused && s.inputFocused, props.multiline && s.textarea]}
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
    telephone: '', adresse: '',
    motDePasse: '', confirmPwd: '',
    motifDemande: '',
  });
  const [loading, setLoading] = useState(false);
  function set(key) { return (val) => setForm(f => ({ ...f, [key]: val })); }

  async function handleSubmit() {
    const { nom, prenom, email, motDePasse, confirmPwd } = form;
    if (!nom || !prenom || !email || !motDePasse) {
      Alert.alert('Champs requis', 'Nom, prénom, e-mail et mot de passe sont obligatoires.');
      return;
    }
    if (motDePasse !== confirmPwd) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas.');
      return;
    }
    try {
      setLoading(true);
      const { confirmPwd: _, ...payload } = form;
      await inscription(payload);
      Alert.alert(
        'Inscription réussie',
        'Votre compte est en attente de validation par l\'administrateur SOFITEX.',
        [{ text: 'Retour connexion', onPress: () => navigation.replace('Login') }],
      );
    } catch (e) {
      const msg = e.message || 'Une erreur est survenue.';
      Alert.alert('Inscription impossible', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.flex}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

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
            <Text style={s.cardSub}>
              Remplissez ce formulaire pour accéder à vos données personnelles.
              Votre compte sera activé après validation.
            </Text>

            <Section icon={<IconUser />} title="Informations personnelles" />
            <View style={s.row}>
              <View style={s.half}><Field label="Nom *" placeholder="OUEDRAOGO" value={form.nom} onChangeText={set('nom')} autoCapitalize="characters" /></View>
              <View style={s.half}><Field label="Prénom *" placeholder="Idrissa" value={form.prenom} onChangeText={set('prenom')} /></View>
            </View>
            <Field label="E-mail *" placeholder="idrissa@email.com" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" />
            <Field label="Téléphone" placeholder="+226 70 00 00 00" value={form.telephone} onChangeText={set('telephone')} keyboardType="phone-pad" />
            <Field label="Adresse" placeholder="Secteur 15, Ouagadougou" value={form.adresse} onChangeText={set('adresse')} />

            <Section icon={<IconShield />} title="Sécurité" />
            <Field label="Mot de passe *" placeholder="••••••••" value={form.motDePasse} onChangeText={set('motDePasse')} secureTextEntry autoCapitalize="none" />
            <Field label="Confirmer le mot de passe *" placeholder="••••••••" value={form.confirmPwd} onChangeText={set('confirmPwd')} secureTextEntry autoCapitalize="none" />

            <Section icon={<IconMessage />} title="Motif de la demande (optionnel)" />
            <Field
              label="Pourquoi souhaitez-vous accéder à vos données ?"
              placeholder="Ex : Je souhaite vérifier les données collectées lors de mon contrat..."
              value={form.motifDemande}
              onChangeText={set('motifDemande')}
              multiline
              numberOfLines={3}
            />

            <View style={s.legalBox}>
              <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" style={{ marginTop: 1 }}>
                <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke={COLORS.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </Svg>
              <Text style={s.legalText}>
                Vos données sont traitées conformément à la loi burkinabè n°001-2021/AN
                portant protection des données à caractère personnel.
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

          <Text style={s.footer}>SOFITEX · Société Burkinabè des Fibres Textiles</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.primary },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: 48 },

  hero: { paddingHorizontal: 24, paddingTop: 44, paddingBottom: 32 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 28 },
  backText: { color: 'rgba(255,255,255,0.75)', fontSize: 14, fontWeight: '600' },
  brand: { fontSize: 24, fontWeight: '800', color: COLORS.white, letterSpacing: 2 },
  tagline: { fontSize: 14, color: 'rgba(255,255,255,0.55)', marginTop: 4 },

  card: { marginHorizontal: 16, backgroundColor: COLORS.surface, borderRadius: RADIUS.xl, padding: 24, ...SHADOW.md },
  cardTitle: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 5 },
  cardSub: { fontSize: 13, color: COLORS.textMuted, marginBottom: 22, lineHeight: 19 },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, marginBottom: 14 },
  sectionIconWrap: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.6 },

  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },

  fieldGroup: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
  input: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md,
    paddingHorizontal: 13, paddingVertical: 12,
    fontSize: 14, color: COLORS.textPrimary, backgroundColor: COLORS.background,
  },
  inputFocused: { borderColor: COLORS.accent, backgroundColor: COLORS.white },
  textarea: { minHeight: 80, textAlignVertical: 'top', paddingTop: 12 },

  legalBox: {
    flexDirection: 'row', gap: 10, alignItems: 'flex-start',
    backgroundColor: COLORS.accentMuted, borderRadius: RADIUS.md,
    padding: 14, marginVertical: 16,
    borderLeftWidth: 3, borderLeftColor: COLORS.accent,
  },
  legalText: { flex: 1, fontSize: 12, color: COLORS.textSecondary, lineHeight: 18 },

  btnPrimary: {
    backgroundColor: COLORS.accent, borderRadius: RADIUS.md,
    paddingVertical: 15, alignItems: 'center', marginTop: 4,
  },
  btnDisabled: { opacity: 0.55 },
  btnPrimaryText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },

  footer: { textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: 11, marginTop: 24, paddingHorizontal: 24 },
});