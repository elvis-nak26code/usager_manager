// src/screens/MesDemandesScreen.js
import React from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, SafeAreaView, Platform, StatusBar,
} from 'react-native';
import Svg, { Path, Circle, Line, Polyline, Rect } from 'react-native-svg';
import { COLORS, RADIUS, SHADOW } from '../theme';

const STATUT_CONFIG = {
  EN_COURS:  { label: 'En attente',  bg: COLORS.statusEnAttente,  text: COLORS.statusEnAttenteText,  accent: COLORS.pending },
  ACCEPTEE:  { label: 'Acceptée',    bg: COLORS.statusAcceptee,   text: COLORS.statusAccepteeText,   accent: COLORS.success },
  REJETEE:   { label: 'Rejetée',     bg: COLORS.statusRejetee,    text: COLORS.statusRejeteeText,    accent: COLORS.error },
};
const TYPE_CONFIG = {
  MODIFICATION: { label: 'Modification', color: COLORS.blue },
  SUPPRESSION:  { label: 'Suppression',  color: COLORS.error },
  ACCES:        { label: 'Accès',        color: COLORS.teal },
};

function IconArrowLeft() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M19 12H5M12 19l-7-7 7-7" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}
function IconEdit({ color }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconTrash({ color }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Polyline points="3 6 5 6 21 6" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M19 6l-1 14H6L5 6" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M9 6V4h6v2" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconKey({ color }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Circle cx="7" cy="17" r="4" stroke={color} strokeWidth="2"/>
      <Path d="M10.5 13.5L20 4" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Path d="M17 7l3 3" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconClock() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={COLORS.textMuted} strokeWidth="2"/>
      <Polyline points="12 7 12 12 15 15" stroke={COLORS.textMuted} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconCheck() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
      <Polyline points="20 6 9 17 4 12" stroke={COLORS.textMuted} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconClipboard() {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
      <Rect x="8" y="2" width="8" height="4" rx="1" stroke={COLORS.textMuted} strokeWidth="2"/>
      <Path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2" stroke={COLORS.textMuted} strokeWidth="2"/>
    </Svg>
  );
}

function TypeIcon({ type }) {
  const cfg = TYPE_CONFIG[type] || { color: COLORS.textMuted };
  if (type === 'MODIFICATION') return <IconEdit color={cfg.color} />;
  if (type === 'SUPPRESSION')  return <IconTrash color={cfg.color} />;
  return <IconKey color={cfg.color} />;
}

export default function MesDemandesScreen({ route, navigation }) {
  const { demandes = [] } = route.params || {};

  const renderItem = ({ item }) => {
    const statut = STATUT_CONFIG[item.statutDemande] || STATUT_CONFIG.EN_COURS;
    const type   = TYPE_CONFIG[item.typeDemande] || { label: item.typeDemande, color: COLORS.textMuted };

    return (
      <View style={s.card}>
        <View style={[s.cardAccent, { backgroundColor: statut.accent }]} />
        <View style={s.cardBody}>
          <View style={s.cardTop}>
            <View style={s.typeRow}>
              <View style={[s.typeIconWrap, { backgroundColor: type.color + '14' }]}>
                <TypeIcon type={item.typeDemande} />
              </View>
              <Text style={[s.typeLabel, { color: type.color }]}>{type.label}</Text>
            </View>
            <View style={[s.statutBadge, { backgroundColor: statut.bg }]}>
              <Text style={[s.statutText, { color: statut.text }]}>{statut.label}</Text>
            </View>
          </View>

          {item.donneeValeur && (
            <View style={s.refBox}>
              <Text style={s.refLabel}>Donnée concernée</Text>
              <Text style={s.refVal}>{item.donneeValeur}</Text>
            </View>
          )}

          {item.descriptionDemande && (
            <Text style={s.description} numberOfLines={2}>{item.descriptionDemande}</Text>
          )}

          {item.nouvelleValeur && (
            <View style={s.infoBox}>
              <Text style={s.infoLabel}>Valeur demandée</Text>
              <Text style={s.infoVal}>{item.nouvelleValeur}</Text>
            </View>
          )}

          {item.statutDemande === 'REJETEE' && item.motifRejet && (
            <View style={[s.infoBox, s.infoBoxRed]}>
              <Text style={[s.infoLabel, { color: COLORS.error }]}>Motif du rejet</Text>
              <Text style={s.infoVal}>{item.motifRejet}</Text>
            </View>
          )}

          {item.reponse && (
            <View style={[s.infoBox, s.infoBoxGreen]}>
              <Text style={[s.infoLabel, { color: COLORS.success }]}>Réponse SOFITEX</Text>
              <Text style={s.infoVal}>{item.reponse}</Text>
            </View>
          )}

          <View style={s.cardFooter}>
            {item.dateDemande && (
              <View style={s.dateRow}><IconClock /><Text style={s.dateText}>{new Date(item.dateDemande).toLocaleDateString('fr-BF')}</Text></View>
            )}
            {item.dateTraitement && (
              <View style={s.dateRow}><IconCheck /><Text style={s.dateText}>Traité le {new Date(item.dateTraitement).toLocaleDateString('fr-BF')}</Text></View>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <IconArrowLeft />
        </TouchableOpacity>
        <View>
          <Text style={s.headerTitle}>Mes demandes</Text>
          <Text style={s.headerSub}>{demandes.length} demande{demandes.length > 1 ? 's' : ''} au total</Text>
        </View>
      </View>

      <View style={s.legendRow}>
        {Object.entries(STATUT_CONFIG).map(([key, val]) => (
          <View key={key} style={[s.legendItem, { backgroundColor: val.bg }]}>
            <View style={[s.legendDot, { backgroundColor: val.accent }]} />
            <Text style={[s.legendText, { color: val.text }]}>{val.label}</Text>
          </View>
        ))}
      </View>

      {demandes.length === 0 ? (
        <View style={s.empty}>
          <View style={s.emptyIconWrap}><IconClipboard /></View>
          <Text style={s.emptyTitle}>Aucune demande</Text>
          <Text style={s.emptySub}>Vous n'avez encore soumis aucune demande.</Text>
        </View>
      ) : (
        <FlatList
          data={demandes}
          keyExtractor={i => String(i.idDemande)}
          renderItem={renderItem}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
        />
      )}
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

  legendRow: {
    flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 14,
    backgroundColor: COLORS.background, flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: RADIUS.full, paddingHorizontal: 11, paddingVertical: 6,
  },
  legendDot: { width: 6, height: 6, borderRadius: 3 },
  legendText: { fontSize: 11.5, fontWeight: '800' },

  list: { padding: 16, paddingTop: 4, paddingBottom: 40 },
  card: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, marginBottom: 12,
    overflow: 'hidden', position: 'relative',
    borderWidth: 0.5, borderColor: COLORS.borderLight, ...SHADOW.sm,
  },
  cardAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  cardBody: { padding: 16, paddingLeft: 20 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  typeIconWrap: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  typeLabel: { fontSize: 14, fontWeight: '800' },
  statutBadge: { borderRadius: RADIUS.full, paddingHorizontal: 11, paddingVertical: 5 },
  statutText: { fontSize: 11, fontWeight: '800' },

  refBox: { backgroundColor: COLORS.background, borderRadius: RADIUS.md, padding: 11, marginBottom: 11 },
  refLabel: { fontSize: 10, fontWeight: '800', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  refVal: { fontSize: 13.5, fontWeight: '700', color: COLORS.textPrimary, marginTop: 3 },

  description: { fontSize: 13.5, color: COLORS.textSecondary, lineHeight: 19, marginBottom: 11, fontWeight: '500' },

  infoBox: {
    backgroundColor: COLORS.blue + '0E', borderRadius: RADIUS.md,
    padding: 11, marginBottom: 11, borderLeftWidth: 3, borderLeftColor: COLORS.blue,
  },
  infoBoxRed: { backgroundColor: COLORS.error + '0E', borderLeftColor: COLORS.error },
  infoBoxGreen: { backgroundColor: COLORS.success + '0E', borderLeftColor: COLORS.success },
  infoLabel: { fontSize: 10, fontWeight: '800', color: COLORS.blue, textTransform: 'uppercase', letterSpacing: 0.5 },
  infoVal: { fontSize: 13.5, color: COLORS.textPrimary, marginTop: 3, fontWeight: '500' },

  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dateText: { fontSize: 11, color: COLORS.textMuted, fontWeight: '500' },

  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIconWrap: {
    width: 68, height: 68, borderRadius: 22, backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
    borderWidth: 0.5, borderColor: COLORS.borderLight, ...SHADOW.sm,
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center' },
  emptySub: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', marginTop: 8, lineHeight: 20, fontWeight: '500' },
});