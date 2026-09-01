// src/screens/HomeScreen.js
import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView, ActivityIndicator,
  Linking, RefreshControl, Modal, FlatList,
  Platform, StatusBar,
} from 'react-native';
import Svg, { Path, Circle, Rect, Polyline, Line } from 'react-native-svg';
import { COLORS, RADIUS, SHADOW } from '../theme';
import {
  getMesDonnees, getMesDemandes, clearSession, getSession,
  getNotifsNonLues, getMesNotifications, marquerNotifLue, marquerToutesLues,
} from '../services/api';
import { showAlert } from '../utils/alert';

const CIL_URL = 'https://www.cil.bf';
const POLL_INTERVAL = 30000; // 30s

// ── Icônes ────────────────────────────────────────────────
function IconFolder({ color = COLORS.teal }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}
function IconClipboard({ color = COLORS.blue }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Rect x="8" y="2" width="8" height="4" rx="1" stroke={color} strokeWidth="2"/>
      <Path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2" stroke={color} strokeWidth="2"/>
      <Line x1="9" y1="12" x2="15" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Line x1="9" y1="16" x2="13" y2="16" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconAlert({ color = COLORS.orange }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Line x1="12" y1="9" x2="12" y2="13" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <Circle cx="12" cy="17" r="1" fill={color}/>
    </Svg>
  );
}
function IconClock({ color = COLORS.pending }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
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
    <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
      <Path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round"/>
      <Polyline points="16 17 21 12 16 7" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Line x1="21" y1="12" x2="9" y2="12" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}
function IconBell() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <Path d="M13.73 21a2 2 0 01-3.46 0" stroke={COLORS.white} strokeWidth="2" strokeLinecap="round"/>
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

// ── Grille de statistiques ──────────────────────────────────
function StatCard({ icon, label, sub, count, color }) {
  return (
    <View style={s.statCard}>
      <View style={[s.statIconWrap, { backgroundColor: color + '16' }]}>{icon}</View>
      <Text style={s.statCount}>{count}</Text>
      <Text style={s.statLabel}>{label}</Text>
      <Text style={s.statSub} numberOfLines={1}>{sub}</Text>
    </View>
  );
}

function StatsGrid({ donnees, sensibles, demandes, demandesEnAttente }) {
  const rows = [
    { icon: <IconFolder color={COLORS.teal} />, label: 'Données', sub: 'Enregistrées par SOFITEX', count: donnees.length, color: COLORS.teal },
    { icon: <IconAlert color={COLORS.orange} />, label: 'Sensibles', sub: 'À surveiller', count: sensibles.length, color: COLORS.orange },
    { icon: <IconClipboard color={COLORS.blue} />, label: 'Demandes', sub: 'Total soumises', count: demandes.length, color: COLORS.blue },
    { icon: <IconClock color={COLORS.pending} />, label: 'En attente', sub: 'En traitement', count: demandesEnAttente.length, color: COLORS.pending },
  ];
  return (
    <View style={s.statsWrap}>
      <Text style={s.blockLabel}>Mes statistiques</Text>
      <View style={s.statsGrid}>
        {rows.map((row, i) => <StatCard key={i} {...row} />)}
      </View>
    </View>
  );
}

function ActionBtn({ icon, label, onPress, color, badge }) {
  return (
    <TouchableOpacity style={s.actionBtn} onPress={onPress} activeOpacity={0.85}>
      <View style={[s.actionIconWrap, { backgroundColor: color + '14' }]}>
        {icon}
        {badge > 0 && (
          <View style={s.badge}><Text style={s.badgeText}>{badge > 9 ? '9+' : badge}</Text></View>
        )}
      </View>
      <Text style={s.actionLabel}>{label}</Text>
      <IconChevronRight color={COLORS.textMuted} />
    </TouchableOpacity>
  );
}

function DonneeRow({ donnee, isLast }) {
  const accent = donnee.typeDonneeSensible ? COLORS.error : COLORS.accent;
  return (
    <View style={[s.donneeRow, isLast && { borderBottomWidth: 0 }]}>
      <View style={[s.donneeAccent, { backgroundColor: accent }]} />
      <View style={s.donneeLeft}>
        <Text style={s.donneeType}>{donnee.typeDonneeNom}</Text>
        <Text style={s.donneeValeur} numberOfLines={1}>{donnee.valeur}</Text>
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
        style={[s.notifItem, isUnread && s.notifUnread, { borderLeftColor: isUnread ? color : 'transparent' }]}
        onPress={() => isUnread && onMarkLue(item.idNotification)}
        activeOpacity={0.75}
      >
        <View style={[s.notifDot, { backgroundColor: isUnread ? color : COLORS.borderLight }]} />
        <View style={s.notifContent}>
          <Text style={[s.notifType, { color }]}>{item.typeNotification?.replace(/_/g, ' ')}</Text>
          <Text style={s.notifText}>{item.contenu}</Text>
          <Text style={s.notifDate}>{item.dateEnvoi ? new Date(item.dateEnvoi).toLocaleDateString('fr-BF') : ''}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.drawerOverlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
        <View style={s.drawerCard}>
          <View style={s.drawerHandle} />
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
              <Text style={s.notifEmptyText}>Aucune notification pour le moment</Text>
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
      showAlert('Erreur', e.message);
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
    showAlert('Déconnexion', 'Voulez-vous vous déconnecter ?', [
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
        <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={s.loadingText}>Chargement de votre espace…</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      {/* Navbar */}
      <View style={s.navbar}>
        <View>
          <Text style={s.navTitle}>Mon espace</Text>
          <Text style={s.navSub}>SOFITEX · Données personnelles</Text>
        </View>
        <View style={s.navRight}>
          <TouchableOpacity style={s.iconCircleBtn} onPress={() => setShowNotifs(true)}>
            <IconBell />
            {unreadCount > 0 && (
              <View style={s.bellBadge}>
                <Text style={s.bellBadgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={s.avatarBtn} onPress={handleLogout} activeOpacity={0.8}>
            <Text style={s.avatarText}>{initials}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.iconCircleBtn}
            onPress={handleLogout}
            activeOpacity={0.8}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <IconLogout />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={s.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}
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

        <StatsGrid donnees={donnees} sensibles={sensibles} demandes={demandes} demandesEnAttente={demandesEnAttente} />

        <TouchableOpacity
          style={s.plainteBanner}
          onPress={() => Linking.openURL(CIL_URL).catch(() => showAlert('Erreur', "Impossible d'ouvrir la plateforme CIL."))}
          activeOpacity={0.9}
        >
          <View style={s.plainteLeft}>
            <View style={s.plainteIconWrap}><IconScale /></View>
            <View style={s.plainteTextWrap}>
              <Text style={s.plainteTitle}>Porter une plainte</Text>
              <Text style={s.plainteSubtitle}>Plateforme en ligne de la CIL Burkina</Text>
            </View>
          </View>
          <View style={s.plainteChevronWrap}><IconChevronRight color={COLORS.white} /></View>
        </TouchableOpacity>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Actions</Text>
          <View style={s.actionsCol}>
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
              <TouchableOpacity onPress={() => navigation.navigate('MesDonnees', { donnees, userId: user?.id })} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={s.voirTout}>Voir tout</Text>
              </TouchableOpacity>
            </View>
            <View style={s.donneesList}>
              {donnees.slice(0, 4).map((d, i) => (
                <DonneeRow key={d.idDonnee} donnee={d} isLast={i === Math.min(donnees.length, 4) - 1} />
              ))}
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
  loadingText: { color: COLORS.textMuted, marginTop: 14, fontSize: 13, fontWeight: '500' },

  navbar: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 16, paddingBottom: 22,
    borderBottomLeftRadius: RADIUS.xl, borderBottomRightRadius: RADIUS.xl,
    ...SHADOW.md,
  },
  navTitle: { fontSize: 18, fontWeight: '800', color: COLORS.white, letterSpacing: 0.2 },
  navSub: { fontSize: 11.5, color: 'rgba(255,255,255,0.55)', marginTop: 3, fontWeight: '500' },
  navRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconCircleBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute', top: -3, right: -3,
    backgroundColor: COLORS.error, borderRadius: 8,
    minWidth: 17, height: 17, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3,
    borderWidth: 2, borderColor: COLORS.primary,
  },
  bellBadgeText: { color: COLORS.white, fontSize: 9, fontWeight: '800' },
  avatarBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: COLORS.accent,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarText: { fontSize: 14, fontWeight: '800', color: COLORS.primaryDark },

  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 36 },

  greeting: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 4 },
  greetingName: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: 0.1 },
  greetingDate: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 4, textTransform: 'capitalize', fontWeight: '500' },

  statsWrap: { marginTop: 18, paddingHorizontal: 16 },
  blockLabel: {
    fontSize: 12, fontWeight: '800', color: COLORS.textMuted,
    textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 10, paddingHorizontal: 4,
  },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: {
    flexBasis: '47.5%', flexGrow: 1,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    padding: 14, borderWidth: 0.5, borderColor: COLORS.borderLight, ...SHADOW.sm,
  },
  statIconWrap: {
    width: 36, height: 36, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  statCount: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.5 },
  statLabel: { fontSize: 12.5, fontWeight: '700', color: COLORS.textPrimary, marginTop: 3 },
  statSub: { fontSize: 10.5, color: COLORS.textMuted, marginTop: 1, fontWeight: '500' },

  plainteBanner: {
    marginHorizontal: 16, marginTop: 18,
    backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.lg,
    padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ...SHADOW.sm,
  },
  plainteLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  plainteIconWrap: {
    width: 46, height: 46, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center',
  },
  plainteTextWrap: { flex: 1 },
  plainteTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.white },
  plainteSubtitle: { fontSize: 11.5, color: 'rgba(255,255,255,0.6)', marginTop: 3, fontWeight: '500' },
  plainteChevronWrap: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center',
  },

  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: {
    fontSize: 12, fontWeight: '800', color: COLORS.textMuted,
    marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.6,
  },
  voirTout: { fontSize: 13, color: COLORS.accent, fontWeight: '700' },

  actionsCol: { gap: 10 },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    padding: 14, borderWidth: 0.5, borderColor: COLORS.borderLight, ...SHADOW.sm,
  },
  actionIconWrap: {
    width: 46, height: 46, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center', position: 'relative',
  },
  actionLabel: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  badge: {
    position: 'absolute', top: -5, right: -5,
    backgroundColor: COLORS.error, borderRadius: 10,
    minWidth: 19, height: 19, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4,
    borderWidth: 2, borderColor: COLORS.surface,
  },
  badgeText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },

  donneesList: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, overflow: 'hidden', borderWidth: 0.5, borderColor: COLORS.borderLight, ...SHADOW.sm },
  donneeRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 13, paddingRight: 14,
    borderBottomWidth: 1, borderBottomColor: COLORS.borderLight,
  },
  donneeAccent: { width: 3, alignSelf: 'stretch', borderRadius: 2, marginRight: 13, marginLeft: 14 },
  donneeLeft: { flex: 1, marginRight: 10 },
  donneeType: { fontSize: 10, fontWeight: '800', color: COLORS.accent, textTransform: 'uppercase', letterSpacing: 0.6 },
  donneeValeur: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 3 },
  donneeMeta: { fontSize: 11, color: COLORS.textMuted, marginTop: 2, fontWeight: '500' },
  sensibleTag: { backgroundColor: COLORS.error + '14', borderRadius: RADIUS.full, paddingHorizontal: 9, paddingVertical: 4 },
  sensibleTagText: { fontSize: 10, color: COLORS.error, fontWeight: '800' },

  emptyBox: { alignItems: 'center', padding: 40, marginTop: 20, marginHorizontal: 16 },
  emptyIconWrap: {
    width: 68, height: 68, borderRadius: 22, backgroundColor: COLORS.surface,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
    borderWidth: 0.5, borderColor: COLORS.borderLight, ...SHADOW.sm,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center' },
  emptySub: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', marginTop: 7, lineHeight: 19, fontWeight: '500' },

  // Notif drawer
  drawerOverlay: { flex: 1, backgroundColor: 'rgba(15,31,24,0.55)', justifyContent: 'flex-end' },
  drawerCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl,
    paddingHorizontal: 20, paddingTop: 10, paddingBottom: 40, maxHeight: '78%',
  },
  drawerHandle: {
    width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.borderLight,
    alignSelf: 'center', marginBottom: 14,
  },
  drawerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  drawerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  drawerActions: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  markAllBtn: { paddingVertical: 5, paddingHorizontal: 10, backgroundColor: COLORS.accentMuted, borderRadius: RADIUS.full },
  markAllText: { fontSize: 12.5, color: COLORS.primaryLight, fontWeight: '700' },
  closeBtn: { padding: 4 },

  notifItem: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    paddingVertical: 13, paddingHorizontal: 10,
    borderBottomWidth: 1, borderBottomColor: COLORS.borderLight,
    borderLeftWidth: 3, marginBottom: 2,
  },
  notifUnread: { backgroundColor: COLORS.surfaceAlt, borderRadius: RADIUS.md },
  notifDot: { width: 8, height: 8, borderRadius: 4, marginTop: 5, flexShrink: 0 },
  notifContent: { flex: 1 },
  notifType: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  notifText: { fontSize: 13.5, color: COLORS.textPrimary, lineHeight: 19, fontWeight: '500' },
  notifDate: { fontSize: 11, color: COLORS.textMuted, marginTop: 5, fontWeight: '500' },
  notifEmpty: { paddingVertical: 50, alignItems: 'center' },
  notifEmptyText: { fontSize: 14, color: COLORS.textMuted, fontWeight: '500' },
});