// src/screens/MesDonneesScreen.js

import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  SafeAreaView, Modal, TextInput, ActivityIndicator,
  StatusBar, Platform, KeyboardAvoidingView,
} from 'react-native';
import Svg, { Path, Circle, Line, Polyline, Rect } from 'react-native-svg';
import { COLORS, RADIUS, SHADOW } from '../theme';
import { soumettreDemandeModification, soumettreDemandeSupression } from '../services/api';
import { showAlert } from '../utils/alert';

function IconArrowLeft() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M19 12H5M12 19l-7-7 7-7" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}
function IconEdit({ color = COLORS.blue }) {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconTrash({ color = COLORS.error }) {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Polyline points="3 6 5 6 21 6" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M19 6l-1 14H6L5 6" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M10 11v6M14 11v6" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M9 6V4h6v2" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconX() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Line x1="18" y1="6" x2="6" y2="18" stroke={COLORS.textMuted} strokeWidth="2" strokeLinecap="round"/>
      <Line x1="6" y1="6" x2="18" y2="18" stroke={COLORS.textMuted} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconInfo() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={COLORS.pending} strokeWidth="2"/>
      <Line x1="12" y1="8" x2="12" y2="8" stroke={COLORS.pending} strokeWidth="2" strokeLinecap="round"/>
      <Line x1="12" y1="12" x2="12" y2="16" stroke={COLORS.pending} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconFolder() {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
      <Path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" stroke={COLORS.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}

export default function MesDonneesScreen({ route, navigation }) {
  const { donnees = [], userId } = route.params || {};
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDonnee, setSelectedDonnee] = useState(null);
  const [modalMode, setModalMode] = useState('MODIFICATION');
  const [nouvelleValeur, setNouvelleValeur] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  function ouvrirModification(donnee) {
    setSelectedDonnee(donnee); setModalMode('MODIFICATION');
    setNouvelleValeur(donnee.valeur || ''); setDescription('');
    setModalVisible(true);
  }
  function ouvrirSuppression(donnee) {
    setSelectedDonnee(donnee); setModalMode('SUPPRESSION');
    setNouvelleValeur(''); setDescription('');
    setModalVisible(true);
  }

  async function soumettreDemande() {
    if (modalMode === 'MODIFICATION' && !nouvelleValeur.trim()) {
      showAlert('Champ requis', 'Veuillez saisir la nouvelle valeur souhaitée.'); return;
    }
    if (!description.trim()) {
      showAlert('Champ requis', 'Veuillez expliquer le motif de votre demande.'); return;
    }
    try {
      setLoading(true);
      const payload = {
        usagerId: userId, donneeId: selectedDonnee.idDonnee,
        typeDemande: modalMode, descriptionDemande: description,
        ...(modalMode === 'MODIFICATION' ? { nouvelleValeur: nouvelleValeur.trim() } : {}),
      };
      if (modalMode === 'MODIFICATION') await soumettreDemandeModification(payload);
      else await soumettreDemandeSupression(payload);
      setModalVisible(false);
      showAlert('Demande envoyée', `Votre demande de ${modalMode.toLowerCase()} a été soumise et sera traitée par SOFITEX.`);
    } catch (e) {
      showAlert('Erreur', e.message);
    } finally {
      setLoading(false);
    }
  }

  const renderItem = ({ item }) => {
    const accent = item.typeDonneeSensible ? COLORS.error : COLORS.accent;
    return (
      <View style={s.card}>
        <View style={[s.cardAccent, { backgroundColor: accent }]} />
        <View style={s.cardHeader}>
          <View style={s.typeRow}>
            <Text style={s.typeLabel}>{item.typeDonneeNom}</Text>
            {item.typeDonneeSensible && (
              <View style={s.sensibleBadge}><Text style={s.sensibleText}>Sensible</Text></View>
            )}
          </View>
          <Text style={s.valeur} numberOfLines={2}>{item.valeur}</Text>
          <View style={s.metaWrap}>
            {item.traitementNom      && <Text style={s.meta}>Traitement · {item.traitementNom}</Text>}
            {item.personneNomComplet && <Text style={s.meta}>Personne · {item.personneNomComplet}</Text>}
            {item.dateCollecte       && <Text style={s.meta}>Collecté le {new Date(item.dateCollecte).toLocaleDateString('fr-BF')}</Text>}
          </View>
        </View>
        <View style={s.cardActions}>
          <TouchableOpacity style={s.actionBtn} onPress={() => ouvrirModification(item)} activeOpacity={0.75}>
            <IconEdit />
            <Text style={s.actionBtnTextBlue}>Modifier</Text>
          </TouchableOpacity>
          <View style={s.actionDivider} />
          <TouchableOpacity style={s.actionBtn} onPress={() => ouvrirSuppression(item)} activeOpacity={0.75}>
            <IconTrash />
            <Text style={s.actionBtnTextRed}>Supprimer</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const isModif = modalMode === 'MODIFICATION';

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} translucent={false} />
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <IconArrowLeft />
        </TouchableOpacity>
        <View>
          <Text style={s.headerTitle}>Mes données</Text>
          <Text style={s.headerSub}>{donnees.length} donnée{donnees.length > 1 ? 's' : ''} collectée{donnees.length > 1 ? 's' : ''}</Text>
        </View>
      </View>

      {donnees.length === 0 ? (
        <View style={s.empty}>
          <View style={s.emptyIconWrap}><IconFolder /></View>
          <Text style={s.emptyTitle}>Aucune donnée</Text>
          <Text style={s.emptySub}>SOFITEX n'a pas encore collecté de données vous concernant.</Text>
        </View>
      ) : (
        <FlatList
          data={donnees}
          keyExtractor={i => String(i.idDonnee)}
          renderItem={renderItem}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView
          style={s.overlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => !loading && setModalVisible(false)} />
          <View style={s.modalCard}>
            <View style={s.drawerHandle} />
            <View style={s.modalTop}>
              <Text style={s.modalTitle}>
                {isModif ? 'Demande de modification' : 'Demande de suppression'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={s.closeBtn} disabled={loading}>
                <IconX />
              </TouchableOpacity>
            </View>

            {selectedDonnee && (
              <View style={s.refBox}>
                <Text style={s.refLabel}>Donnée concernée</Text>
                <Text style={s.refValue}>{selectedDonnee.typeDonneeNom} · {selectedDonnee.valeur}</Text>
              </View>
            )}

            {isModif && (
              <View style={s.fieldGroup}>
                <Text style={s.fieldLabel}>Nouvelle valeur souhaitée *</Text>
                <TextInput
                  style={[s.fieldInput, focusedField === 'valeur' && s.fieldInputFocused]}
                  value={nouvelleValeur}
                  onChangeText={setNouvelleValeur}
                  placeholder="Valeur correcte..."
                  placeholderTextColor={COLORS.textMuted}
                  onFocus={() => setFocusedField('valeur')}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            )}

            <View style={s.fieldGroup}>
              <Text style={s.fieldLabel}>Motif de la demande *</Text>
              <TextInput
                style={[s.fieldInput, s.fieldTextarea, focusedField === 'desc' && s.fieldInputFocused]}
                value={description}
                onChangeText={setDescription}
                placeholder={isModif ? 'Ex : La valeur saisie est incorrecte…' : 'Ex : Je ne souhaite plus que cette donnée soit conservée…'}
                placeholderTextColor={COLORS.textMuted}
                multiline numberOfLines={3}
                onFocus={() => setFocusedField('desc')}
                onBlur={() => setFocusedField(null)}
              />
            </View>

            {!isModif && (
              <View style={s.warningBox}>
                <IconInfo />
                <Text style={s.warningText}>
                  La suppression sera soumise à validation par SOFITEX conformément à la loi n°001-2021/AN.
                </Text>
              </View>
            )}

            <View style={s.modalActions}>
              <TouchableOpacity style={s.btnCancel} onPress={() => setModalVisible(false)} disabled={loading}>
                <Text style={s.btnCancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.btnConfirm, !isModif && s.btnConfirmDanger, loading && s.btnDisabled]}
                onPress={soumettreDemande} disabled={loading}
                activeOpacity={0.85}
              >
                {loading
                  ? <ActivityIndicator color={COLORS.white} size="small" />
                  : <Text style={s.btnConfirmText}>Envoyer</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    backgroundColor: COLORS.primary, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 16, paddingBottom: 20, gap: 14,
    borderBottomLeftRadius: RADIUS.xl, borderBottomRightRadius: RADIUS.xl,
    ...SHADOW.md,
  },
  backBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.white },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 3, fontWeight: '500' },

  list: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, marginBottom: 12,
    overflow: 'hidden', position: 'relative',
    borderWidth: 0.5, borderColor: COLORS.borderLight, ...SHADOW.sm,
  },
  cardAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  cardHeader: { padding: 16, paddingLeft: 20 },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 7 },
  typeLabel: { fontSize: 10.5, fontWeight: '800', color: COLORS.accent, textTransform: 'uppercase', letterSpacing: 0.7 },
  sensibleBadge: { backgroundColor: COLORS.error + '14', borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 2 },
  sensibleText: { fontSize: 10, color: COLORS.error, fontWeight: '800' },
  valeur: { fontSize: 16.5, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.2 },
  metaWrap: { marginTop: 8, gap: 3 },
  meta: { fontSize: 12, color: COLORS.textMuted, fontWeight: '500' },

  cardActions: { borderTopWidth: 1, borderTopColor: COLORS.borderLight, flexDirection: 'row' },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingVertical: 14 },
  actionDivider: { width: 1, backgroundColor: COLORS.borderLight },
  actionBtnTextBlue: { fontSize: 12.5, fontWeight: '800', color: COLORS.blue },
  actionBtnTextRed: { fontSize: 12.5, fontWeight: '800', color: COLORS.error },

  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIconWrap: {
    width: 68, height: 68, borderRadius: 22, backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
    borderWidth: 0.5, borderColor: COLORS.borderLight, ...SHADOW.sm,
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center' },
  emptySub: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', marginTop: 8, lineHeight: 20, fontWeight: '500' },

  overlay: { flex: 1, backgroundColor: 'rgba(15,31,24,0.55)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl,
    padding: 24, paddingBottom: 36,
  },
  drawerHandle: {
    width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.borderLight,
    alignSelf: 'center', marginBottom: 16,
  },
  modalTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  modalTitle: { fontSize: 17.5, fontWeight: '800', color: COLORS.textPrimary, flex: 1, paddingRight: 12 },
  closeBtn: { padding: 4 },

  refBox: { backgroundColor: COLORS.background, borderRadius: RADIUS.md, padding: 13, marginBottom: 18 },
  refLabel: { fontSize: 10.5, fontWeight: '800', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.6 },
  refValue: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 4 },

  fieldGroup: { marginBottom: 16 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.4 },
  fieldInput: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md,
    paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 14.5, color: COLORS.textPrimary, backgroundColor: COLORS.background,
  },
  fieldInputFocused: { borderColor: COLORS.accent, backgroundColor: COLORS.white },
  fieldTextarea: { minHeight: 88, textAlignVertical: 'top', paddingTop: 13 },

  warningBox: {
    flexDirection: 'row', gap: 10, alignItems: 'flex-start',
    backgroundColor: '#FFFBEB', borderRadius: RADIUS.md,
    padding: 13, marginBottom: 18, borderLeftWidth: 3, borderLeftColor: COLORS.pending,
  },
  warningText: { flex: 1, fontSize: 12.5, color: '#78350F', lineHeight: 18, fontWeight: '500' },

  modalActions: { flexDirection: 'row', gap: 12, marginTop: 4 },
  btnCancel: { flex: 1, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingVertical: 14, alignItems: 'center' },
  btnCancelText: { fontSize: 14, fontWeight: '700', color: COLORS.textSecondary },
  btnConfirm: { flex: 1, backgroundColor: COLORS.accent, borderRadius: RADIUS.md, paddingVertical: 14, alignItems: 'center', ...SHADOW.sm },
  btnConfirmDanger: { backgroundColor: COLORS.error },
  btnDisabled: { opacity: 0.55 },
  btnConfirmText: { fontSize: 14, fontWeight: '800', color: COLORS.white },
});