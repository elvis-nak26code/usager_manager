// src/screens/MesDonneesScreen.js

import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  SafeAreaView, Modal, TextInput, Alert, ActivityIndicator,
  StatusBar, Platform,
} from 'react-native';
import Svg, { Path, Circle, Line, Polyline, Rect } from 'react-native-svg';
import { COLORS, RADIUS, SHADOW } from '../theme';
import { soumettreDemandeModification, soumettreDemandeSupression } from '../services/api';

function IconArrowLeft() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M19 12H5M12 19l-7-7 7-7" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}
function IconEdit() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke={COLORS.blue} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke={COLORS.blue} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconTrash() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Polyline points="3 6 5 6 21 6" stroke={COLORS.error} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M19 6l-1 14H6L5 6" stroke={COLORS.error} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M10 11v6M14 11v6" stroke={COLORS.error} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M9 6V4h6v2" stroke={COLORS.error} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconX() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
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
      Alert.alert('Champ requis', 'Veuillez saisir la nouvelle valeur souhaitée.'); return;
    }
    if (!description.trim()) {
      Alert.alert('Champ requis', 'Veuillez expliquer le motif de votre demande.'); return;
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
      Alert.alert('Demande envoyée', `Votre demande de ${modalMode.toLowerCase()} a été soumise et sera traitée par SOFITEX.`);
    } catch (e) {
      Alert.alert('Erreur', e.message);
    } finally {
      setLoading(false);
    }
  }

  const renderItem = ({ item }) => (
    <View style={s.card}>
      <View style={s.cardHeader}>
        <View style={s.typeRow}>
          <Text style={s.typeLabel}>{item.typeDonneeNom}</Text>
          {item.typeDonneeSensible && (
            <View style={s.sensibleBadge}><Text style={s.sensibleText}>Sensible</Text></View>
          )}
        </View>
        <Text style={s.valeur}>{item.valeur}</Text>
        {item.traitementNom    && <Text style={s.meta}>Traitement · {item.traitementNom}</Text>}
        {item.personneNomComplet && <Text style={s.meta}>Personne · {item.personneNomComplet}</Text>}
        {item.dateCollecte     && <Text style={s.meta}>Collecté le {new Date(item.dateCollecte).toLocaleDateString('fr-BF')}</Text>}
      </View>
      <View style={s.cardActions}>
        <TouchableOpacity style={s.actionBtn} onPress={() => ouvrirModification(item)} activeOpacity={0.8}>
          <IconEdit />
          <Text style={s.actionBtnTextBlue}>Demander modification</Text>
        </TouchableOpacity>
        <View style={s.actionDivider} />
        <TouchableOpacity style={s.actionBtn} onPress={() => ouvrirSuppression(item)} activeOpacity={0.8}>
          <IconTrash />
          <Text style={s.actionBtnTextRed}>Demander suppression</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const isModif = modalMode === 'MODIFICATION';

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} translucent={false} />
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}><IconArrowLeft /></TouchableOpacity>
        <View>
          <Text style={s.headerTitle}>Mes données</Text>
          <Text style={s.headerSub}>{donnees.length} donnée(s) collectée(s)</Text>
        </View>
      </View>

      {donnees.length === 0 ? (
        <View style={s.empty}>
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
        <View style={s.overlay}>
          <View style={s.modalCard}>
            <View style={s.modalTop}>
              <Text style={s.modalTitle}>
                {isModif ? 'Demande de modification' : 'Demande de suppression'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={s.closeBtn}><IconX /></TouchableOpacity>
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
              >
                {loading
                  ? <ActivityIndicator color={COLORS.white} size="small" />
                  : <Text style={s.btnConfirmText}>Envoyer</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
  flex: 1,
  backgroundColor: COLORS.primary, // ou COLORS.background selon l'écran
  paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
},
  header: {
    backgroundColor: COLORS.primary, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 14, paddingBottom: 14, gap: 14,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: COLORS.white },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.55)', marginTop: 2 },

  list: { padding: 16, paddingBottom: 40 },
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, marginBottom: 12, overflow: 'hidden', ...SHADOW.sm },
  cardHeader: { padding: 16 },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  typeLabel: { fontSize: 10, fontWeight: '800', color: COLORS.accent, textTransform: 'uppercase', letterSpacing: 0.7 },
  sensibleBadge: { backgroundColor: COLORS.error + '14', borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 2 },
  sensibleText: { fontSize: 10, color: COLORS.error, fontWeight: '700' },
  valeur: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  meta: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },

  cardActions: { borderTopWidth: 1, borderTopColor: COLORS.borderLight, flexDirection: 'row' },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 13 },
  actionDivider: { width: 1, backgroundColor: COLORS.borderLight },
  actionBtnTextBlue: { fontSize: 12, fontWeight: '700', color: COLORS.blue },
  actionBtnTextRed: { fontSize: 12, fontWeight: '700', color: COLORS.error },

  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center' },
  emptySub: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', marginTop: 8, lineHeight: 20 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl,
    padding: 24, paddingBottom: 42,
  },
  modalTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  closeBtn: { padding: 4 },

  refBox: { backgroundColor: COLORS.background, borderRadius: RADIUS.md, padding: 12, marginBottom: 16 },
  refLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  refValue: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary, marginTop: 3 },

  fieldGroup: { marginBottom: 14 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 7, textTransform: 'uppercase', letterSpacing: 0.4 },
  fieldInput: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md,
    paddingHorizontal: 13, paddingVertical: 12,
    fontSize: 14, color: COLORS.textPrimary, backgroundColor: COLORS.background,
  },
  fieldInputFocused: { borderColor: COLORS.accent, backgroundColor: COLORS.white },
  fieldTextarea: { minHeight: 80, textAlignVertical: 'top', paddingTop: 12 },

  warningBox: {
    flexDirection: 'row', gap: 10, alignItems: 'flex-start',
    backgroundColor: '#FFFBEB', borderRadius: RADIUS.md,
    padding: 12, marginBottom: 16, borderLeftWidth: 3, borderLeftColor: COLORS.pending,
  },
  warningText: { flex: 1, fontSize: 12, color: '#78350F', lineHeight: 18 },

  modalActions: { flexDirection: 'row', gap: 12, marginTop: 4 },
  btnCancel: { flex: 1, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingVertical: 14, alignItems: 'center' },
  btnCancelText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  btnConfirm: { flex: 1, backgroundColor: COLORS.accent, borderRadius: RADIUS.md, paddingVertical: 14, alignItems: 'center' },
  btnConfirmDanger: { backgroundColor: COLORS.error },
  btnDisabled: { opacity: 0.55 },
  btnConfirmText: { fontSize: 14, fontWeight: '700', color: COLORS.white },
});