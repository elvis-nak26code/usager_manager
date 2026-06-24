// src/screens/HomeScreen.js
import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView, ActivityIndicator,
  Alert, Linking, RefreshControl, Modal, FlatList,
  Platform, StatusBar,
} from 'react-native';
import Svg, { Path, Circle, Rect, Polyline, Line } from 'react-native-svg';
import { COLORS, RADIUS, SHADOW } from '../theme';
import {
  getMesDonnees, getMesDemandes, clearSession, getSession,
  getNotifsNonLues, getMesNotifications, marquerNotifLue, marquerToutesLues,
} from '../services/api';

const CIL_URL = 'https://www.cil.bf';
const POLL_INTERVAL = 30000; // 30s

// ── Icônes ────────────────────────────────────────────────
function IconFolder({ color = COLORS.teal }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}
function IconClipboard({ color = COLORS.blue }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Rect x="8" y="2" width="8" height="4" rx="1" stroke={color} strokeWidth="2"/>
      <Path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2" stroke={color} strokeWidth="2"/>
      <Line x1="9" y1="12" x2="15" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Line x1="9" y1="16" x2="13" y2="16" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconAlert({ color = COLORS.orange }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Line x1="12" y1="9" x2="12" y2="13" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Circle cx="12" cy="17" r="1" fill={color}/>
    </Svg>
  );
}
function IconClock({ color = COLORS.pending }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2"/>
      <Polyline points="12 7 12 12 15 15" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconScale({ color = COLORS.white }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path d="M12 3v18M3 9l9-6 9 6M5 20h14" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Path d="M5 9l-2 5h4L5 9zM19 9l-2 5h4L19 9z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}
function IconChevronRight({ color = COLORS.accentLight }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path d="M9 18l6-6-6-6" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}
function IconLogout() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round"/>
      <Polyline points="16 17 21 12 16 7" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Line x1="21" y1="12" x2="9" y2="12" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconBell({ hasUnread }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Path d="M13.73 21a2 2 0 01-3.46 0" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round"/>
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

// ── Type notif → couleur ───────────────────────────────────
const NOTIF_COLOR = {
  CONFIRMATION: COLORS.success,
  ALERTE:       COLORS.error,
  DEMANDE_MODIFICATION: COLORS.blue,
  DEMANDE_SUPPRESSION:  COLORS.error,
  RAPPEL:       COLORS.pending,
  RELANCE:      COLORS.orange,
  PLAINTE:      COLORS.orange,
};

// ── Tableau de stats ───────────────────────────────────────
function StatsTable({ donnees, sensibles, demandes, demandesEnAttente }) {
  const rows = [
    { icon: <IconFolder color="#1D9E75" />, label: 'Données collectées', sub: 'Enregistrées par SOFITEX', count: donnees.length, color: '#1D9E75' },
    { icon: <IconAlert color="#D85A30" />, label: 'Données sensibles', sub: 'À surveiller', count: sensibles.length, color: '#D85A30' },
    { icon: <IconClipboard color="#378ADD" />, label: 'Mes demandes', sub: 'Total soumises', count: demandes.length, color: '#378ADD' },
    { icon: <IconClock color="#BA7517" />, label: 'En attente', sub: 'En cours de traitement', count: demandesEnAttente.length, color: '#BA7517' },
  ];
  return (
    <View style={s.tableCard}>
      <View style={s.tableHeader}><Text style={s.tableHeaderText}>Mes statistiques</Text></View>
      {rows.map((row, i) => (
        <View key={i} style={[s.tableRow, i === rows.length - 1 && { borderBottomWidth: 0 }]}>
          <View style={s.tableIcon}>{row.icon}</View>
          <View style={s.tableInfo}>
            <Text style={s.tableLabel}>{row.label}</Text>
            <Text style={s.tableSub}>{row.sub}</Text>
          </View>
          <Text style={[s.tableCount, { color: row.color }]}>{row.count}</Text>
        </View>
      ))}
    </View>
  );
}

function ActionBtn({ icon, label, onPress, color, badge }) {
  return (
    <TouchableOpacity style={[s.actionBtn, { borderColor: color + '30' }]} onPress={onPress} activeOpacity={0.8}>
      <View style={[s.actionIconWrap, { backgroundColor: color + '14' }]}>
        {icon}
        {badge > 0 && (
          <View style={s.badge}><Text style={s.badgeText}>{badge}</Text></View>
        )}
      </View>
      <Text style={s.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function DonneeRow({ donnee }) {
  return (
    <View style={s.donneeRow}>
      <View style={s.donneeLeft}>
        <Text style={s.donneeType}>{donnee.typeDonneeNom}</Text>
        <Text style={s.donneeValeur}>{donnee.valeur}</Text>
        {donnee.traitementNom && <Text style={s.donneeMeta}>{donnee.traitementNom}</Text>}
      </View>
      {donnee.typeDonneeSensible && (
        <View style={s.sensibleTag}><Text style={s.sensibleTagText}>Sensible</Text></View>
      )}
    </View>
  );
}

// ── Drawer Notifications ───────────────────────────────────
function NotifDrawer({ visible, notifications, onClose, onMarkLue, onMarkAll, userId }) {
  const renderNotif = ({ item }) => {
    const color = NOTIF_COLOR[item.typeNotification] || COLORS.textMuted;
    const isUnread = item.statut === 'NON_LUE';
    return (
      <TouchableOpacity
        style={[s.notifItem, isUnread && s.notifUnread]}
        onPress={() => isUnread && onMarkLue(item.idNotification)}
        activeOpacity={0.8}
      >
        <View style={[s.notifDot, { backgroundColor: isUnread ? color : 'transparent', borderColor: color }]} />
        <View style={s.notifContent}>
          <Text style={[s.notifType, { color }]}>{item.typeNotification?.replace('_', ' ')}</Text>
          <Text style={s.notifText}>{item.contenu}</Text>
          <Text style={s.notifDate}>{item.dateEnvoi ? new Date(item.dateEnvoi).toLocaleDateString('fr-BF') : ''}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.drawerOverlay}>
        <View style={s.drawerCard}>
          <View style={s.drawerTop}>
            <Text style={s.drawerTitle}>Notifications</Text>
            <View style={s.drawerActions}>
              {notifications.some(n => n.statut === 'NON_LUE') && (
                <TouchableOpacity onPress={() => onMarkAll(userId)} style={s.markAllBtn}>
                  <Text style={s.markAllText}>Tout lire</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={onClose} style={s.closeBtn}><IconX /></TouchableOpacity>
            </View>
          </View>
          {notifications.length === 0 ? (
            <View style={s.notifEmpty}>
              <Text style={s.notifEmptyText}>Aucune notification</Text>
            </View>
          ) : (
            <FlatList
              data={notifications}
              keyExtractor={i => String(i.idNotification)}
              renderItem={renderNotif}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

// ── Screen principal ───────────────────────────────────────
export default function HomeScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [donnees, setDonnees] = useState([]);
  const [demandes, setDemandes] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const pollRef = useRef(null);

  const loadNotifs = useCallback(async (userId) => {
    try {
      const data = await getMesNotifications(userId);
      const list = Array.isArray(data) ? data : [];
      setNotifications(list);
      setUnreadCount(list.filter(n => n.statut === 'NON_LUE').length);
    } catch (_) {}
  }, []);

  const loadData = useCallback(async () => {
    try {
      const session = await getSession();
      if (!session) { navigation.replace('Login'); return; }
      setUser(session);
      const [d, dem] = await Promise.all([getMesDonnees(), getMesDemandes()]);
      setDonnees(Array.isArray(d) ? d : []);
      setDemandes(Array.isArray(dem) ? dem : []);
      if (session.id) await loadNotifs(session.id);
    } catch (e) {
      Alert.alert('Erreur', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [navigation, loadNotifs]);

  useEffect(() => {
    loadData();
    // Polling notifications toutes les 30s
    pollRef.current = setInterval(async () => {
      const session = await getSession();
      if (session?.id) await loadNotifs(session.id);
    }, POLL_INTERVAL);
    return () => clearInterval(pollRef.current);
  }, [loadData, loadNotifs]);

  async function handleLogout() {
    Alert.alert('Déconnexion', 'Voulez-vous vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Déconnecter', style: 'destructive',
        onPress: async () => { await clearSession(); navigation.replace('Login'); } },
    ]);
  }

  async function handleMarkLue(notifId) {
    try {
      await marquerNotifLue(notifId);
      setNotifications(prev =>
        prev.map(n => n.idNotification === notifId ? { ...n, statut: 'LUE' } : n)
      );
      setUnreadCount(c => Math.max(0, c - 1));
    } catch (_) {}
  }

  async function handleMarkAll(userId) {
    try {
      await marquerToutesLues(userId);
      setNotifications(prev => prev.map(n => ({ ...n, statut: 'LUE' })));
      setUnreadCount(0);
    } catch (_) {}
  }

  const sensibles = donnees.filter(d => d.typeDonneeSensible);
  const demandesEnAttente = demandes.filter(d => d.statutDemande === 'EN_COURS');
  const initials = user?.email?.charAt(0)?.toUpperCase() || 'U';

  if (loading) {
    return (
      <View style={s.loadingBox}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={s.loadingText}>Chargement…</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      {/* Navbar */}
      <View style={s.navbar}>
        <View>
          <Text style={s.navTitle}>Mon espace</Text>
          <Text style={s.navSub}>SOFITEX · Données personnelles</Text>
        </View>
        <View style={s.navRight}>
          {/* Cloche notifications */}
          <TouchableOpacity style={s.bellBtn} onPress={() => setShowNotifs(true)}>
            <IconBell />
            {unreadCount > 0 && (
              <View style={s.bellBadge}>
                <Text style={s.bellBadgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
          {/* Avatar / déconnexion */}
          <TouchableOpacity style={s.avatarBtn} onPress={handleLogout}>
            <Text style={s.avatarText}>{initials}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={s.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor={COLORS.accent} />
        }
      >
        <View style={s.greeting}>
          <Text style={s.greetingName}>Bonjour, {user?.email?.split('@')[0]} 👋</Text>
          <Text style={s.greetingDate}>
            {new Date().toLocaleDateString('fr-BF', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </Text>
        </View>

        <StatsTable donnees={donnees} sensibles={sensibles} demandes={demandes} demandesEnAttente={demandesEnAttente} />

        <TouchableOpacity
          style={s.plainteBanner}
          onPress={() => Linking.openURL(CIL_URL).catch(() => Alert.alert('Erreur', "Impossible d'ouvrir la plateforme CIL."))}
          activeOpacity={0.88}
        >
          <View style={s.plainteLeft}>
            <View style={s.plainteIconWrap}><IconScale /></View>
            <View>
              <Text style={s.plainteTitle}>Porter une plainte</Text>
              <Text style={s.plainteSubtitle}>Plateforme en ligne de la CIL Burkina</Text>
            </View>
          </View>
          <IconChevronRight />
        </TouchableOpacity>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Actions</Text>
          <View style={s.actionsRow}>
            <ActionBtn
              icon={<IconFolder color={COLORS.teal} />}
              label="Mes données"
              onPress={() => navigation.navigate('MesDonnees', { donnees, userId: user?.id })}
              color={COLORS.teal}
            />
            <ActionBtn
              icon={<IconClipboard color={COLORS.blue} />}
              label="Mes demandes"
              onPress={() => navigation.navigate('MesDemandes', { demandes })}
              color={COLORS.blue}
              badge={demandesEnAttente.length}
            />
          </View>
        </View>

        {donnees.length > 0 && (
          <View style={s.section}>
            <View style={s.sectionRow}>
              <Text style={s.sectionTitle}>Données récentes</Text>
              <TouchableOpacity onPress={() => navigation.navigate('MesDonnees', { donnees, userId: user?.id })}>
                <Text style={s.voirTout}>Voir tout</Text>
              </TouchableOpacity>
            </View>
            <View style={s.donneesList}>
              {donnees.slice(0, 4).map(d => <DonneeRow key={d.idDonnee} donnee={d} />)}
            </View>
          </View>
        )}

        {donnees.length === 0 && (
          <View style={s.emptyBox}>
            <View style={s.emptyIconWrap}><IconFolder color={COLORS.textMuted} /></View>
            <Text style={s.emptyTitle}>Aucune donnée collectée</Text>
            <Text style={s.emptySub}>SOFITEX n'a pas encore enregistré de données vous concernant.</Text>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      <NotifDrawer
        visible={showNotifs}
        notifications={notifications}
        onClose={() => setShowNotifs(false)}
        onMarkLue={handleMarkLue}
        onMarkAll={handleMarkAll}
        userId={user?.id}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  loadingBox: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  loadingText: { color: COLORS.textMuted, marginTop: 12, fontSize: 13 },

  navbar: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14,
  },
  navTitle: { fontSize: 17, fontWeight: '700', color: COLORS.white },
  navSub: { fontSize: 11, color: 'rgba(255,255,255,0.45)', marginTop: 2 },
  navRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bellBtn: { position: 'relative', padding: 4 },
  bellBadge: {
    position: 'absolute', top: 0, right: 0,
    backgroundColor: COLORS.error, borderRadius: 8,
    minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3,
  },
  bellBadgeText: { color: COLORS.white, fontSize: 9, fontWeight: '800' },
  avatarBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: COLORS.accentLight + '60',
  },
  avatarText: { fontSize: 15, fontWeight: '800', color: COLORS.white },

  scroll: { flex: 1 },
  greeting: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 6 },
  greetingName: { fontSize: 19, fontWeight: '700', color: COLORS.textPrimary },
  greetingDate: { fontSize: 12, color: COLORS.textMuted, marginTop: 3, textTransform: 'capitalize' },

  tableCard: {
    marginHorizontal: 16, marginTop: 20,
    backgroundColor: COLORS.surface, borderRadius: 20,
    overflow: 'hidden', borderWidth: 0.5, borderColor: COLORS.borderLight, ...SHADOW.sm,
  },
  tableHeader: { paddingHorizontal: 18, paddingVertical: 14, borderBottomWidth: 0.5, borderBottomColor: COLORS.borderLight },
  tableHeaderText: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, textTransform: 'uppercase', letterSpacing: 0.4 },
  tableRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 18, paddingVertical: 15,
    borderBottomWidth: 0.5, borderBottomColor: COLORS.borderLight, gap: 14,
  },
  tableIcon: { width: 24, alignItems: 'center' },
  tableInfo: { flex: 1 },
  tableLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  tableSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  tableCount: { fontSize: 22, fontWeight: '700', minWidth: 36, textAlign: 'right' },

  plainteBanner: {
    marginHorizontal: 16, marginTop: 14,
    backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.lg,
    padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ...SHADOW.sm,
  },
  plainteLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  plainteIconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  plainteTitle: { fontSize: 14, fontWeight: '700', color: COLORS.white },
  plainteSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.55)', marginTop: 2 },

  section: { paddingHorizontal: 16, marginTop: 22 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.4 },
  voirTout: { fontSize: 13, color: COLORS.accent, fontWeight: '600' },

  actionsRow: { flexDirection: 'row', gap: 12 },
  actionBtn: { flex: 1, backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: 16, alignItems: 'center', borderWidth: 1.5, ...SHADOW.sm },
  actionIconWrap: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 10, position: 'relative' },
  actionLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary, textAlign: 'center' },
  badge: {
    position: 'absolute', top: -4, right: -4,
    backgroundColor: COLORS.error, borderRadius: 10,
    minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4,
  },
  badgeText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },

  donneesList: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOW.sm },
  donneeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  donneeLeft: { flex: 1, marginRight: 10 },
  donneeType: { fontSize: 10, fontWeight: '800', color: COLORS.accent, textTransform: 'uppercase', letterSpacing: 0.6 },
  donneeValeur: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary, marginTop: 2 },
  donneeMeta: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  sensibleTag: { backgroundColor: COLORS.error + '14', borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 3 },
  sensibleTagText: { fontSize: 10, color: COLORS.error, fontWeight: '700' },

  emptyBox: { alignItems: 'center', padding: 40, marginTop: 16 },
  emptyIconWrap: { width: 64, height: 64, borderRadius: 20, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center', marginBottom: 14, ...SHADOW.sm },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center' },
  emptySub: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', marginTop: 6, lineHeight: 19 },

  // Notif drawer
  drawerOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  drawerCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl,
    padding: 20, paddingBottom: 40, maxHeight: '75%',
  },
  drawerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  drawerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  drawerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  markAllBtn: { paddingVertical: 4, paddingHorizontal: 8 },
  markAllText: { fontSize: 13, color: COLORS.accent, fontWeight: '600' },
  closeBtn: { padding: 4 },

  notifItem: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight,
  },
  notifUnread: { backgroundColor: COLORS.accentMuted || 'rgba(29,158,117,0.05)', borderRadius: RADIUS.md, paddingHorizontal: 8 },
  notifDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, marginTop: 4, flexShrink: 0 },
  notifContent: { flex: 1 },
  notifType: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 3 },
  notifText: { fontSize: 13, color: COLORS.textPrimary, lineHeight: 18 },
  notifDate: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  notifEmpty: { paddingVertical: 40, alignItems: 'center' },
  notifEmptyText: { fontSize: 14, color: COLORS.textMuted },
});