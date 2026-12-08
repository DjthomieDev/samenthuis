import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';

const STORAGE_KEY = '@samenthuis/data-v1';
const COLORS = {
  background: '#F7F7F2',
  white: '#FFFFFF',
  ink: '#202820',
  muted: '#7C847B',
  green: '#3D684B',
  greenPale: '#E8EFE7',
  line: '#E9ECE5',
  orange: '#D99554',
  red: '#B9574C',
};

const EMPTY_DATA = { groceries: [], chores: [], notes: [] };
const TABS = [
  { key: 'groceries', label: 'Boodschappen', icon: '◉' },
  { key: 'chores', label: 'Taken', icon: '✓' },
  { key: 'notes', label: 'Notities', icon: '▤' },
];

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatDate(value) {
  try {
    return new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short' }).format(new Date(value));
  } catch {
    return '';
  }
}

export default function App() {
  const [data, setData] = useState(EMPTY_DATA);
  const [tab, setTab] = useState('groceries');
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (!mounted || !saved) return;
        const parsed = JSON.parse(saved);
        setData({ ...EMPTY_DATA, ...parsed });
      })
      .catch(() => setSaveError(true))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (loading) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      .then(() => setSaveError(false))
      .catch(() => setSaveError(true));
  }, [data, loading]);

  const remainingGroceries = useMemo(
    () => data.groceries.filter((item) => !item.done).length,
    [data.groceries],
  );
  const remainingChores = useMemo(
    () => data.chores.filter((item) => !item.done).length,
    [data.chores],
  );

  const addItem = (value, extra) => {
    const clean = value.trim();
    if (!clean) return;
    const item = { id: makeId(), title: clean, done: false, createdAt: new Date().toISOString() };
    if (tab === 'groceries') setData((current) => ({ ...current, groceries: [item, ...current.groceries] }));
    if (tab === 'chores') setData((current) => ({
      ...current,
      chores: [{ ...item, person: extra.trim() }, ...current.chores],
    }));
    if (tab === 'notes') setData((current) => ({
      ...current,
      notes: [{ ...item, body: extra.trim() }, ...current.notes],
    }));
    setModalOpen(false);
  };

  const toggleItem = (collection, id) => {
    setData((current) => ({
      ...current,
      [collection]: current[collection].map((item) => item.id === id ? { ...item, done: !item.done } : item),
    }));
  };

  const removeItem = (collection, id) => {
    setData((current) => ({ ...current, [collection]: current[collection].filter((item) => item.id !== id) }));
  };

  const activeTab = TABS.find((item) => item.key === tab);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.screen}>
        <View style={styles.topBar}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>s</Text></View>
          <View style={styles.brandCopy}>
            <Text style={styles.brandName}>samen thuis</Text>
            <Text style={styles.brandSubtitle}>kleine dingen, samen geregeld</Text>
          </View>
          <View style={styles.homeBadge}><Text style={styles.homeBadgeIcon}>⌂</Text></View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.greetingRow}>
            <View>
              <Text style={styles.eyebrow}>JULLIE PLEK</Text>
              <Text style={styles.heading}>Goed geregeld.</Text>
            </View>
            <View style={styles.dateBadge}>
              <Text style={styles.dateDay}>{new Date().getDate()}</Text>
              <Text style={styles.dateMonth}>{new Intl.DateTimeFormat('nl-NL', { month: 'short' }).format(new Date()).replace('.', '').toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryTop}>
              <View style={styles.summaryIcon}><Text style={styles.summaryIconText}>✳</Text></View>
              <Text style={styles.summaryLabel}>DEZE WEEK THUIS</Text>
            </View>
            <Text style={styles.summaryTitle}>
              {remainingGroceries + remainingChores === 0
                ? 'Alles bijgewerkt. Lekker bezig!'
                : `${remainingGroceries + remainingChores} ${remainingGroceries + remainingChores === 1 ? 'ding' : 'dingen'} op jullie lijstje`}
            </Text>
            <View style={styles.summaryMetaRow}>
              <Text style={styles.summaryMeta}>{remainingGroceries} boodschappen</Text>
              <View style={styles.metaDot} />
              <Text style={styles.summaryMeta}>{remainingChores} taken</Text>
            </View>
            <View style={styles.summaryDecoration}><View style={styles.decorCircle} /><View style={styles.decorCircleSmall} /></View>
          </View>

          <View style={styles.tabRow}>
            {TABS.map((item) => {
              const selected = tab === item.key;
              return (
                <Pressable key={item.key} accessibilityRole="tab" accessibilityState={{ selected }} onPress={() => setTab(item.key)} style={[styles.tab, selected && styles.tabSelected]}>
                  <Text style={[styles.tabIcon, selected && styles.tabTextSelected]}>{item.icon}</Text>
                  <Text style={[styles.tabText, selected && styles.tabTextSelected]}>{item.label}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>{activeTab.label}</Text>
              <Text style={styles.sectionSubtitle}>{tab === 'groceries' ? 'Alles voor jullie volgende ronde' : tab === 'chores' ? 'Samen houden we het fijn' : 'Handig om te onthouden'}</Text>
            </View>
            <Pressable onPress={() => setModalOpen(true)} accessibilityRole="button" accessibilityLabel={`Voeg toe aan ${activeTab.label.toLowerCase()}`} style={styles.addButton}>
              <Text style={styles.addButtonPlus}>＋</Text>
              <Text style={styles.addButtonText}>Nieuw</Text>
            </Pressable>
          </View>

          {saveError && <Text style={styles.errorText}>Opslaan lukte niet. Controleer de opslagruimte van je toestel.</Text>}
          {loading ? (
            <View style={styles.loadingBox}><ActivityIndicator color={COLORS.green} /><Text style={styles.loadingText}>Even laden…</Text></View>
          ) : (
            <ListContent
              tab={tab}
              data={data}
              onToggle={toggleItem}
              onRemove={removeItem}
              onAdd={() => setModalOpen(true)}
            />
          )}
          <Text style={styles.privacyNote}>🔒  Jullie gegevens blijven op dit toestel.</Text>
          <Text style={styles.versionText}>SAMEN THUIS  ·  EENVOUDIG SAMEN DOEN</Text>
        </ScrollView>

        <AddModal visible={modalOpen} tab={tab} onClose={() => setModalOpen(false)} onSave={addItem} />
      </View>
    </SafeAreaView>
  );
}

function ListContent({ tab, data, onToggle, onRemove, onAdd }) {
  const items = data[tab];
  if (!items.length) {
    return (
      <View style={styles.emptyCard}>
        <View style={styles.emptyArt}><Text style={styles.emptyIcon}>{tab === 'groceries' ? '◌' : tab === 'chores' ? '✳' : '▤'}</Text></View>
        <Text style={styles.emptyTitle}>{tab === 'groceries' ? 'Nog niets op het lijstje' : tab === 'chores' ? 'Alles is al gedaan?' : 'Een lege pagina'}</Text>
        <Text style={styles.emptyCopy}>{tab === 'groceries' ? 'Voeg iets toe dat jullie straks nodig hebben.' : tab === 'chores' ? 'Zet een klusje klaar, dan vergeet niemand het.' : 'Bewaar hier een handig briefje voor thuis.'}</Text>
        <Pressable onPress={onAdd} style={styles.emptyButton}><Text style={styles.emptyButtonText}>＋  Eerste {tab === 'groceries' ? 'boodschap' : tab === 'chores' ? 'taak' : 'notitie'}</Text></Pressable>
      </View>
    );
  }

  if (tab === 'notes') {
    return (
      <View style={styles.notesGrid}>
        {items.map((item) => (
          <View key={item.id} style={styles.noteCard}>
            <View style={styles.noteTop}><View style={styles.notePin} /><Pressable onPress={() => onRemove('notes', item.id)} hitSlop={10} accessibilityLabel="Verwijder notitie"><Text style={styles.removeText}>×</Text></Pressable></View>
            <Text style={styles.noteTitle}>{item.title}</Text>
            {!!item.body && <Text style={styles.noteBody}>{item.body}</Text>}
            <Text style={styles.noteDate}>{formatDate(item.createdAt)}</Text>
          </View>
        ))}
      </View>
    );
  }

  const collection = tab;
  const openItems = items.filter((item) => !item.done);
  const doneItems = items.filter((item) => item.done);
  return (
    <View style={styles.listCard}>
      {openItems.map((item, index) => (
        <View key={item.id} style={[styles.listItem, index < openItems.length - 1 && styles.listDivider]}>
          <Pressable onPress={() => onToggle(collection, item.id)} style={styles.checkbox} accessibilityRole="checkbox" accessibilityState={{ checked: item.done }}>
            <Text style={styles.checkmark}>{item.done ? '✓' : ''}</Text>
          </Pressable>
          <View style={styles.itemCopy}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            {tab === 'chores' && !!item.person && <Text style={styles.itemDetail}>Voor {item.person}</Text>}
          </View>
          <Pressable onPress={() => onRemove(collection, item.id)} hitSlop={10} accessibilityLabel="Verwijder item"><Text style={styles.removeText}>×</Text></Pressable>
        </View>
      ))}
      {!!doneItems.length && <Text style={styles.doneHeading}>AFGEROND · {doneItems.length}</Text>}
      {doneItems.map((item) => (
        <View key={item.id} style={styles.listItem}>
          <Pressable onPress={() => onToggle(collection, item.id)} style={[styles.checkbox, styles.checkboxDone]} accessibilityRole="checkbox" accessibilityState={{ checked: true }}><Text style={styles.checkmarkDone}>✓</Text></Pressable>
          <Text style={styles.itemDone}>{item.title}</Text>
          <Pressable onPress={() => onRemove(collection, item.id)} hitSlop={10} accessibilityLabel="Verwijder item"><Text style={styles.removeText}>×</Text></Pressable>
        </View>
      ))}
    </View>
  );
}

function AddModal({ visible, tab, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [extra, setExtra] = useState('');
  useEffect(() => {
    if (visible) { setTitle(''); setExtra(''); }
  }, [visible, tab]);
  const isNote = tab === 'notes';
  const isChore = tab === 'chores';
  const titleLabel = isNote ? 'Titel' : isChore ? 'Wat moet er gebeuren?' : 'Wat hebben jullie nodig?';
  const titlePlaceholder = isNote ? 'Bijvoorbeeld: Wifi-code' : isChore ? 'Bijvoorbeeld: planten water geven' : 'Bijvoorbeeld: havermelk';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.modalCard}>
          <View style={styles.modalHandle} />
          <View style={styles.modalHeader}>
            <View><Text style={styles.modalEyebrow}>SAMEN THUIS</Text><Text style={styles.modalTitle}>{isNote ? 'Notitie bewaren' : isChore ? 'Taak toevoegen' : 'Op het lijstje'}</Text></View>
            <Pressable onPress={onClose} style={styles.closeButton} accessibilityLabel="Sluiten"><Text style={styles.closeText}>×</Text></Pressable>
          </View>
          <Text style={styles.inputLabel}>{titleLabel}</Text>
          <TextInput value={title} onChangeText={setTitle} placeholder={titlePlaceholder} placeholderTextColor="#A6ADA4" style={styles.input} autoFocus returnKeyType={isNote ? 'next' : 'done'} onSubmitEditing={() => !isNote && onSave(title, extra)} maxLength={100} />
          {(isNote || isChore) && <>
            <Text style={styles.inputLabel}>{isNote ? 'Notitie' : 'Voor wie?  (optioneel)'}</Text>
            <TextInput value={extra} onChangeText={setExtra} placeholder={isNote ? 'Schrijf iets dat jullie willen onthouden…' : 'Naam'} placeholderTextColor="#A6ADA4" style={[styles.input, isNote && styles.multilineInput]} multiline={isNote} textAlignVertical={isNote ? 'top' : 'center'} maxLength={isNote ? 500 : 50} />
          </>}
          <Pressable onPress={() => onSave(title, extra)} style={[styles.saveButton, !title.trim() && styles.saveButtonDisabled]} accessibilityRole="button">
            <Text style={styles.saveButtonText}>{isNote ? 'Notitie bewaren' : isChore ? 'Taak toevoegen' : 'Toevoegen'}  →</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  screen: { flex: 1, backgroundColor: COLORS.background },
  topBar: { height: 72, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#EDEEE8' },
  brandMark: { width: 38, height: 38, borderRadius: 14, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-5deg' }] },
  brandMarkText: { fontSize: 24, lineHeight: 28, color: '#FFFDF6', fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif' },
  brandCopy: { marginLeft: 11, flex: 1 },
  brandName: { color: COLORS.ink, fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  brandSubtitle: { color: COLORS.muted, fontSize: 11, marginTop: 2 },
  homeBadge: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#ECEFE7', alignItems: 'center', justifyContent: 'center' },
  homeBadgeIcon: { fontSize: 22, color: COLORS.green, lineHeight: 27 },
  scrollContent: { paddingHorizontal: 22, paddingTop: 25, paddingBottom: 28 },
  greetingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  eyebrow: { fontSize: 10, fontWeight: '700', color: COLORS.green, letterSpacing: 1.65, marginBottom: 6 },
  heading: { fontSize: 30, lineHeight: 36, letterSpacing: -1.1, color: COLORS.ink, fontWeight: '700' },
  dateBadge: { width: 48, height: 52, borderRadius: 15, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.line },
  dateDay: { fontSize: 19, fontWeight: '700', color: COLORS.ink, lineHeight: 22 },
  dateMonth: { color: COLORS.green, fontWeight: '700', fontSize: 9, letterSpacing: 0.7 },
  summaryCard: { minHeight: 148, backgroundColor: COLORS.green, borderRadius: 22, padding: 20, overflow: 'hidden', marginBottom: 22 },
  summaryTop: { flexDirection: 'row', alignItems: 'center' },
  summaryIcon: { width: 25, height: 25, borderRadius: 9, backgroundColor: 'rgba(255,255,255,0.17)', alignItems: 'center', justifyContent: 'center', marginRight: 9 },
  summaryIconText: { color: '#F1D9B6', fontSize: 15 },
  summaryLabel: { color: '#D6E1D2', fontSize: 9, fontWeight: '700', letterSpacing: 1.4 },
  summaryTitle: { color: '#FFFDF6', fontSize: 21, lineHeight: 27, fontWeight: '600', letterSpacing: -0.45, marginTop: 11, maxWidth: '83%' },
  summaryMetaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  summaryMeta: { color: '#D7E2D4', fontSize: 11 },
  metaDot: { width: 3, height: 3, backgroundColor: '#D7E2D4', borderRadius: 3, marginHorizontal: 8 },
  summaryDecoration: { position: 'absolute', right: -15, bottom: -34, width: 115, height: 115, borderRadius: 60, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  decorCircle: { width: 79, height: 79, borderRadius: 40, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)' },
  decorCircleSmall: { position: 'absolute', width: 43, height: 43, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(255,255,255,0.13)' },
  tabRow: { flexDirection: 'row', backgroundColor: '#ECEEE8', borderRadius: 15, padding: 4, marginBottom: 25 },
  tab: { flex: 1, borderRadius: 12, minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  tabSelected: { backgroundColor: COLORS.white, shadowColor: '#263529', shadowOpacity: 0.07, shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  tabIcon: { color: '#838B81', fontSize: 14, marginRight: 5, fontWeight: '700' },
  tabText: { color: '#737B72', fontSize: 11, fontWeight: '600' },
  tabTextSelected: { color: COLORS.green },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sectionTitle: { color: COLORS.ink, fontSize: 19, fontWeight: '700', letterSpacing: -0.4 },
  sectionSubtitle: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  addButton: { backgroundColor: COLORS.greenPale, height: 37, paddingHorizontal: 12, borderRadius: 12, flexDirection: 'row', alignItems: 'center' },
  addButtonPlus: { color: COLORS.green, fontSize: 18, lineHeight: 21, marginRight: 4, fontWeight: '500' },
  addButtonText: { color: COLORS.green, fontSize: 12, fontWeight: '700' },
  listCard: { backgroundColor: COLORS.white, borderRadius: 18, paddingHorizontal: 15, paddingVertical: 3, borderWidth: 1, borderColor: '#EFF0EA' },
  listItem: { minHeight: 58, flexDirection: 'row', alignItems: 'center' },
  listDivider: { borderBottomWidth: 1, borderBottomColor: '#F0F1EC' },
  checkbox: { width: 22, height: 22, borderRadius: 8, borderWidth: 1.5, borderColor: '#C9D0C6', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  checkboxDone: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  checkmark: { color: COLORS.white, fontSize: 13, fontWeight: '700', lineHeight: 16 },
  checkmarkDone: { color: COLORS.white, fontSize: 13, fontWeight: '700', lineHeight: 16 },
  itemCopy: { flex: 1 },
  itemTitle: { color: COLORS.ink, fontSize: 14, fontWeight: '500' },
  itemDetail: { color: COLORS.muted, fontSize: 11, marginTop: 3 },
  removeText: { color: '#A8AEA6', fontSize: 22, fontWeight: '300', paddingHorizontal: 3 },
  doneHeading: { color: '#A0A79E', fontSize: 9, letterSpacing: 1.1, fontWeight: '700', paddingTop: 13, paddingBottom: 3, borderTopWidth: 1, borderTopColor: '#F0F1EC' },
  itemDone: { color: '#929A91', textDecorationLine: 'line-through', fontSize: 14, flex: 1 },
  emptyCard: { minHeight: 230, backgroundColor: COLORS.white, borderRadius: 18, borderWidth: 1, borderColor: '#EFF0EA', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 26, paddingVertical: 25 },
  emptyArt: { width: 50, height: 50, borderRadius: 18, backgroundColor: '#F0F3EC', alignItems: 'center', justifyContent: 'center', marginBottom: 13 },
  emptyIcon: { color: COLORS.green, fontSize: 25, fontWeight: '500' },
  emptyTitle: { color: COLORS.ink, fontSize: 15, fontWeight: '700', marginBottom: 6 },
  emptyCopy: { color: COLORS.muted, fontSize: 12, textAlign: 'center', lineHeight: 18, maxWidth: 230 },
  emptyButton: { marginTop: 16, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: COLORS.greenPale, borderRadius: 11 },
  emptyButtonText: { color: COLORS.green, fontWeight: '700', fontSize: 12 },
  notesGrid: { gap: 10 },
  noteCard: { backgroundColor: '#FFFDF8', borderRadius: 16, padding: 15, borderWidth: 1, borderColor: '#EEECE2' },
  noteTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  notePin: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.orange },
  noteTitle: { color: COLORS.ink, fontSize: 15, fontWeight: '700', marginBottom: 5 },
  noteBody: { color: '#626B61', fontSize: 13, lineHeight: 19 },
  noteDate: { color: '#9AA197', fontSize: 10, marginTop: 12 },
  privacyNote: { color: '#778076', fontSize: 11, textAlign: 'center', marginTop: 20 },
  versionText: { color: '#AAB0A8', fontSize: 8, textAlign: 'center', letterSpacing: 1.15, marginTop: 12 },
  loadingBox: { minHeight: 200, backgroundColor: COLORS.white, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: COLORS.muted, fontSize: 12, marginTop: 10 },
  errorText: { color: COLORS.red, fontSize: 12, marginBottom: 10 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(25,34,27,0.35)' },
  modalCard: { backgroundColor: COLORS.background, borderTopLeftRadius: 25, borderTopRightRadius: 25, paddingHorizontal: 23, paddingTop: 12, paddingBottom: Platform.OS === 'ios' ? 34 : 24 },
  modalHandle: { width: 37, height: 4, borderRadius: 2, backgroundColor: '#D9DDD5', alignSelf: 'center', marginBottom: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 23 },
  modalEyebrow: { color: COLORS.green, fontSize: 9, fontWeight: '700', letterSpacing: 1.4, marginBottom: 5 },
  modalTitle: { color: COLORS.ink, fontWeight: '700', fontSize: 23, letterSpacing: -0.5 },
  closeButton: { width: 34, height: 34, borderRadius: 12, backgroundColor: '#ECEEE8', alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#697267', fontSize: 23, lineHeight: 26 },
  inputLabel: { color: '#555F54', fontSize: 11, fontWeight: '700', marginBottom: 8, marginTop: 3 },
  input: { height: 49, borderRadius: 12, borderWidth: 1, borderColor: '#E2E6DE', backgroundColor: COLORS.white, paddingHorizontal: 13, color: COLORS.ink, fontSize: 14, marginBottom: 17 },
  multilineInput: { height: 105, paddingTop: 12, paddingBottom: 12 },
  saveButton: { height: 50, backgroundColor: COLORS.green, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 3 },
  saveButtonDisabled: { opacity: 0.5 },
  saveButtonText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
});
