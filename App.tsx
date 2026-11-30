import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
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

type Pet = { id: string; name: string; kind: string; age: string; note: string };
type Care = { id: string; petId: string; title: string; due: string; done: boolean };
type AppData = { pets: Pet[]; cares: Care[]; welcomed: boolean };
type Tab = 'home' | 'pets' | 'care';
type PetDraft = Omit<Pet, 'id'>;
type CareDraft = Omit<Care, 'id' | 'done'>;

const STORAGE_KEY = '@plan-guau/data-v1';
const initialData: AppData = { pets: [], cares: [], welcomed: false };
const palette = {
  ink: '#292A25', muted: '#77796F', green: '#3F7054', paleGreen: '#E9F1E9',
  orange: '#E98650', cream: '#FFF9F2', card: '#FFFFFF', line: '#EEEAE3',
};

export default function App() {
  const [data, setData] = useState<AppData>(initialData);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>('home');
  const [petModal, setPetModal] = useState(false);
  const [careModal, setCareModal] = useState(false);
  const [petDraft, setPetDraft] = useState<PetDraft>({ name: '', kind: 'Perro', age: '', note: '' });
  const [careDraft, setCareDraft] = useState<CareDraft>({ petId: '', title: '', due: 'Hoy' });

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => { if (saved) setData({ ...initialData, ...JSON.parse(saved) }); })
      .catch(() => Alert.alert('Aviso', 'No se pudieron cargar los datos guardados.'))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data, ready]);

  const pending = useMemo(() => data.cares.filter((item) => !item.done), [data.cares]);
  const petName = (id: string) => data.pets.find((pet) => pet.id === id)?.name ?? 'Mascota';

  const addPet = () => {
    if (!petDraft.name.trim()) return Alert.alert('Falta el nombre', 'Escribe el nombre de tu mascota.');
    setData((current) => ({ ...current, pets: [...current.pets, { ...petDraft, name: petDraft.name.trim(), id: Date.now().toString() }] }));
    setPetDraft({ name: '', kind: 'Perro', age: '', note: '' });
    setPetModal(false);
  };

  const addCare = () => {
    if (!careDraft.title.trim() || !careDraft.petId) return Alert.alert('Completa los datos', 'Elige una mascota y escribe el cuidado.');
    setData((current) => ({ ...current, cares: [{ ...careDraft, title: careDraft.title.trim(), id: Date.now().toString(), done: false }, ...current.cares] }));
    setCareDraft({ petId: data.pets[0]?.id ?? '', title: '', due: 'Hoy' });
    setCareModal(false);
  };

  const toggleCare = (id: string) => setData((current) => ({
    ...current,
    cares: current.cares.map((item) => item.id === id ? { ...item, done: !item.done } : item),
  }));

  const finishWelcome = () => setData((current) => ({ ...current, welcomed: true }));

  if (!ready) return <SafeAreaView style={styles.loading}><Text style={styles.brand}>Plan Guau</Text><Text style={styles.muted}>Preparando tu espacio…</Text></SafeAreaView>;

  if (!data.welcomed) return (
    <SafeAreaView style={styles.welcome}>
      <StatusBar style="dark" />
      <View style={styles.welcomeArt}><Text style={styles.welcomeEmoji}>🐶</Text><Text style={styles.artHeart}>♥</Text></View>
      <Text style={styles.eyebrow}>UN HOGAR MÁS FELIZ</Text>
      <Text style={styles.welcomeTitle}>Todo el cuidado{ '\n' }que se merece.</Text>
      <Text style={styles.welcomeBody}>Organiza la vida de tus mascotas, guarda sus datos importantes y no olvides ningún cuidado.</Text>
      <Pressable style={styles.primaryButton} onPress={finishWelcome}><Text style={styles.primaryButtonText}>Empezar</Text><Text style={styles.buttonArrow}>→</Text></Pressable>
      <Text style={styles.localNotice}>Tus datos se guardan en este dispositivo.</Text>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={styles.topBar}><View><Text style={styles.brand}>plan<Text style={{ color: palette.orange }}>guau</Text></Text><Text style={styles.topCaption}>Cuidarlos también es quererlos</Text></View><View style={styles.avatar}><Text style={styles.avatarText}>🐾</Text></View></View>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {tab === 'home' && <>
          <View style={styles.greeting}><Text style={styles.greetingTitle}>¡Hola! <Text style={{ color: palette.orange }}>☀</Text></Text><Text style={styles.muted}>Un día bonito para cuidar de ellos.</Text></View>
          <View style={styles.summaryCard}><View style={styles.summaryTop}><View><Text style={styles.summaryLabel}>TU FAMILIA</Text><Text style={styles.summaryNumber}>{data.pets.length} {data.pets.length === 1 ? 'mascota' : 'mascotas'}</Text></View><Text style={styles.summaryEmoji}>🐕</Text></View><View style={styles.summaryDivider} /><View style={styles.summaryBottom}><Text style={styles.summaryFoot}>{pending.length ? `Tienes ${pending.length} cuidado${pending.length === 1 ? '' : 's'} pendiente${pending.length === 1 ? '' : 's'}` : 'Todo al día. ¡Buen trabajo!'}</Text><Text style={styles.summaryCheck}>{pending.length ? '♡' : '✓'}</Text></View></View>
          <SectionTitle title="Próximos cuidados" action={pending.length ? 'Ver todos' : undefined} onAction={() => setTab('care')} />
          {pending.slice(0, 3).map((item) => <CareRow key={item.id} item={item} pet={petName(item.petId)} onToggle={toggleCare} />)}
          {pending.length === 0 && <EmptyCard icon="🌿" title="Sin pendientes por ahora" text="Añade vacunas, paseos o cualquier cuidado." />}
          <SectionTitle title="Tus mascotas" action={data.pets.length ? 'Ver todas' : undefined} onAction={() => setTab('pets')} />
          {data.pets.length === 0 ? <EmptyCard icon="🐾" title="Tu familia empieza aquí" text="Añade a tu primera mascota y crea su perfil." /> : <View style={styles.petGrid}>{data.pets.slice(0, 4).map((pet) => <PetCard key={pet.id} pet={pet} />)}</View>}
          <Pressable style={styles.addWide} onPress={() => setPetModal(true)}><Text style={styles.addWidePlus}>＋</Text><Text style={styles.addWideText}>Añadir mascota</Text></Pressable>
        </>}

        {tab === 'pets' && <>
          <PageHeading title="Mis mascotas" subtitle="Cada una tiene una historia que cuidar." />
          {data.pets.length === 0 ? <EmptyCard icon="🐶" title="Aún no hay perfiles" text="Crea el perfil de tu compañero para tener su información a mano." /> : data.pets.map((pet) => <PetDetail key={pet.id} pet={pet} onDelete={() => Alert.alert('Eliminar perfil', `¿Quieres eliminar el perfil de ${pet.name}?`, [{ text: 'Cancelar', style: 'cancel' }, { text: 'Eliminar', style: 'destructive', onPress: () => setData((current) => ({ ...current, pets: current.pets.filter((p) => p.id !== pet.id), cares: current.cares.filter((c) => c.petId !== pet.id) })) }])} />)}
          <Pressable style={styles.primaryButton} onPress={() => setPetModal(true)}><Text style={styles.primaryButtonText}>＋  Añadir mascota</Text></Pressable>
        </>}

        {tab === 'care' && <>
          <PageHeading title="Cuidados" subtitle="Pequeños gestos, mucho bienestar." />
          {data.cares.length === 0 ? <EmptyCard icon="🗓️" title="Tu agenda está despejada" text="Añade vacunas, medicación, baños o paseos." /> : data.cares.map((item) => <CareRow key={item.id} item={item} pet={petName(item.petId)} onToggle={toggleCare} />)}
          <Pressable style={styles.primaryButton} onPress={() => { setCareDraft((current) => ({ ...current, petId: data.pets[0]?.id ?? '' })); setCareModal(true); }}><Text style={styles.primaryButtonText}>＋  Añadir cuidado</Text></Pressable>
        </>}
      </ScrollView>
      <View style={styles.tabBar}>
        <TabButton label="Inicio" icon="⌂" active={tab === 'home'} onPress={() => setTab('home')} />
        <TabButton label="Mascotas" icon="♧" active={tab === 'pets'} onPress={() => setTab('pets')} />
        <TabButton label="Cuidados" icon="♡" active={tab === 'care'} onPress={() => setTab('care')} />
      </View>
      <FormModal visible={petModal} title="Nueva mascota" onClose={() => setPetModal(false)} onSave={addPet} saveLabel="Guardar perfil">
        <Field label="Nombre" value={petDraft.name} onChangeText={(name) => setPetDraft({ ...petDraft, name })} placeholder="Por ejemplo, Luna" />
        <Text style={styles.fieldLabel}>ESPECIE</Text><View style={styles.chipRow}>{['Perro', 'Gato', 'Otra'].map((kind) => <ChoiceChip key={kind} label={kind} selected={petDraft.kind === kind} onPress={() => setPetDraft({ ...petDraft, kind })} />)}</View>
        <Field label="Edad (opcional)" value={petDraft.age} onChangeText={(age) => setPetDraft({ ...petDraft, age })} placeholder="Por ejemplo, 2 años" />
        <Field label="Notas (opcional)" value={petDraft.note} onChangeText={(note) => setPetDraft({ ...petDraft, note })} placeholder="Alergias, gustos…" multiline />
      </FormModal>
      <FormModal visible={careModal} title="Nuevo cuidado" onClose={() => setCareModal(false)} onSave={addCare} saveLabel="Añadir a la agenda">
        {data.pets.length === 0 ? <Text style={styles.modalHint}>Primero añade una mascota en la pestaña “Mascotas”.</Text> : <>
          <Text style={styles.fieldLabel}>MASCOTA</Text><View style={styles.chipRow}>{data.pets.map((pet) => <ChoiceChip key={pet.id} label={pet.name} selected={careDraft.petId === pet.id} onPress={() => setCareDraft({ ...careDraft, petId: pet.id })} />)}</View>
          <Field label="¿Qué hay que hacer?" value={careDraft.title} onChangeText={(title) => setCareDraft({ ...careDraft, title })} placeholder="Ej. Vacuna anual" />
          <Field label="Cuándo" value={careDraft.due} onChangeText={(due) => setCareDraft({ ...careDraft, due })} placeholder="Hoy, mañana, 15 jun…" />
        </>}
      </FormModal>
    </SafeAreaView>
  );
}

function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>{title}</Text>{action && <Pressable onPress={onAction}><Text style={styles.textAction}>{action}  →</Text></Pressable>}</View>;
}
function PageHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return <View style={styles.pageHeading}><Text style={styles.pageTitle}>{title}</Text><Text style={styles.muted}>{subtitle}</Text></View>;
}
function EmptyCard({ icon, title, text }: { icon: string; title: string; text: string }) {
  return <View style={styles.emptyCard}><Text style={styles.emptyIcon}>{icon}</Text><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyText}>{text}</Text></View>;
}
function PetCard({ pet }: { pet: Pet }) {
  return <View style={styles.petCard}><View style={styles.petAvatar}><Text style={styles.petEmoji}>{pet.kind === 'Gato' ? '🐈' : pet.kind === 'Perro' ? '🐕' : '🐾'}</Text></View><Text style={styles.petName}>{pet.name}</Text><Text style={styles.petMeta}>{pet.kind}{pet.age ? ` · ${pet.age}` : ''}</Text></View>;
}
function PetDetail({ pet, onDelete }: { pet: Pet; onDelete: () => void }) {
  return <View style={styles.detailCard}><View style={styles.detailTop}><PetCard pet={pet} /><Pressable onPress={onDelete} accessibilityLabel={`Eliminar ${pet.name}`}><Text style={styles.deleteIcon}>×</Text></Pressable></View>{pet.note ? <Text style={styles.noteText}>{pet.note}</Text> : <Text style={styles.noteText}>Aún no has añadido notas.</Text>}</View>;
}
function CareRow({ item, pet, onToggle }: { item: Care; pet: string; onToggle: (id: string) => void }) {
  return <View style={[styles.careRow, item.done && styles.careDone]}><Pressable style={[styles.checkbox, item.done && styles.checkboxDone]} onPress={() => onToggle(item.id)}><Text style={styles.checkboxText}>{item.done ? '✓' : ''}</Text></Pressable><View style={styles.careCopy}><Text style={[styles.careTitle, item.done && styles.strikethrough]}>{item.title}</Text><Text style={styles.careMeta}>{pet}  ·  {item.due}</Text></View><Text style={styles.carePaw}>🐾</Text></View>;
}
function TabButton({ label, icon, active, onPress }: { label: string; icon: string; active: boolean; onPress: () => void }) {
  return <Pressable style={styles.tabItem} onPress={onPress}><Text style={[styles.tabIcon, active && styles.tabActive]}>{icon}</Text><Text style={[styles.tabLabel, active && styles.tabActive]}>{label}</Text></Pressable>;
}
function Field({ label, value, onChangeText, placeholder, multiline }: { label: string; value: string; onChangeText: (value: string) => void; placeholder: string; multiline?: boolean }) {
  return <View style={styles.field}><Text style={styles.fieldLabel}>{label.toUpperCase()}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#AAA99F" style={[styles.input, multiline && styles.multiline]} multiline={multiline} /></View>;
}
function ChoiceChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipSelected]}><Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text></Pressable>;
}
function FormModal({ visible, title, onClose, onSave, saveLabel, children }: { visible: boolean; title: string; onClose: () => void; onSave: () => void; saveLabel: string; children: React.ReactNode }) {
  return <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}><KeyboardAvoidingView style={styles.modalBackdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><View style={styles.modalSheet}><View style={styles.modalHeader}><Text style={styles.modalTitle}>{title}</Text><Pressable onPress={onClose} style={styles.modalClose}><Text style={styles.modalCloseText}>×</Text></Pressable></View><ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}<Pressable style={[styles.primaryButton, styles.modalSave]} onPress={onSave}><Text style={styles.primaryButtonText}>{saveLabel}</Text></Pressable></ScrollView></View></KeyboardAvoidingView></Modal>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.cream },
  loading: { flex: 1, backgroundColor: palette.cream, alignItems: 'center', justifyContent: 'center', gap: 8 },
  welcome: { flex: 1, backgroundColor: palette.cream, paddingHorizontal: 28, paddingTop: 36, paddingBottom: 24, justifyContent: 'center' },
  welcomeArt: { height: 245, borderRadius: 32, backgroundColor: '#F3E7D7', alignItems: 'center', justifyContent: 'center', marginBottom: 38, position: 'relative' },
  welcomeEmoji: { fontSize: 115 }, artHeart: { position: 'absolute', right: 48, top: 42, fontSize: 32, color: palette.orange, transform: [{ rotate: '14deg' }] },
  eyebrow: { color: palette.green, letterSpacing: 2, fontSize: 11, fontWeight: '800', marginBottom: 12 },
  welcomeTitle: { fontSize: 38, lineHeight: 44, fontWeight: '800', color: palette.ink, letterSpacing: -1 },
  welcomeBody: { color: palette.muted, fontSize: 15, lineHeight: 23, marginTop: 14, marginBottom: 26, maxWidth: 330 },
  localNotice: { textAlign: 'center', marginTop: 16, color: palette.muted, fontSize: 12 },
  topBar: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { fontWeight: '900', fontSize: 25, letterSpacing: -1.2, color: palette.green }, topCaption: { fontSize: 11, color: palette.muted, marginTop: 2 },
  avatar: { width: 43, height: 43, borderRadius: 16, backgroundColor: palette.paleGreen, alignItems: 'center', justifyContent: 'center' }, avatarText: { fontSize: 21 },
  scrollContent: { paddingHorizontal: 22, paddingBottom: 26 }, greeting: { marginTop: 13, marginBottom: 20 }, greetingTitle: { fontSize: 29, fontWeight: '800', color: palette.ink, marginBottom: 3 }, muted: { color: palette.muted, fontSize: 13 },
  summaryCard: { backgroundColor: palette.green, borderRadius: 23, padding: 20, marginBottom: 27 }, summaryTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, summaryLabel: { color: '#C8D9C9', fontSize: 10, fontWeight: '800', letterSpacing: 1.5 }, summaryNumber: { color: 'white', fontSize: 24, fontWeight: '800', marginTop: 5 }, summaryEmoji: { fontSize: 47 }, summaryDivider: { height: 1, backgroundColor: '#FFFFFF33', marginVertical: 13 }, summaryBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, summaryFoot: { color: '#EEF4EC', fontSize: 13 }, summaryCheck: { color: '#F5BA8B', fontSize: 21, fontWeight: '700' },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13, marginTop: 2 }, sectionTitle: { color: palette.ink, fontSize: 18, fontWeight: '800' }, textAction: { color: palette.green, fontWeight: '700', fontSize: 12 },
  emptyCard: { backgroundColor: palette.card, borderRadius: 18, borderWidth: 1, borderColor: palette.line, padding: 20, alignItems: 'center', marginBottom: 24 }, emptyIcon: { fontSize: 30, marginBottom: 8 }, emptyTitle: { color: palette.ink, fontWeight: '700', fontSize: 14 }, emptyText: { color: palette.muted, fontSize: 12, textAlign: 'center', marginTop: 5, lineHeight: 18 },
  petGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 }, petCard: { backgroundColor: palette.card, borderWidth: 1, borderColor: palette.line, borderRadius: 18, padding: 13, width: '47%', alignItems: 'center' }, petAvatar: { width: 52, height: 52, borderRadius: 18, backgroundColor: '#F8EEE4', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }, petEmoji: { fontSize: 28 }, petName: { color: palette.ink, fontWeight: '800', fontSize: 14 }, petMeta: { color: palette.muted, fontSize: 11, marginTop: 3 },
  addWide: { borderWidth: 1, borderColor: '#C9D7C8', borderStyle: 'dashed', borderRadius: 16, minHeight: 52, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 7, marginBottom: 8 }, addWidePlus: { color: palette.green, fontSize: 20 }, addWideText: { color: palette.green, fontWeight: '700', fontSize: 13 },
  careRow: { backgroundColor: palette.card, borderColor: palette.line, borderWidth: 1, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 13, flexDirection: 'row', alignItems: 'center', marginBottom: 9 }, careDone: { opacity: 0.62 }, checkbox: { width: 23, height: 23, borderRadius: 8, borderWidth: 1.5, borderColor: '#C5CEC0', alignItems: 'center', justifyContent: 'center', marginRight: 12 }, checkboxDone: { backgroundColor: palette.green, borderColor: palette.green }, checkboxText: { color: 'white', fontSize: 14, fontWeight: '800' }, careCopy: { flex: 1 }, careTitle: { color: palette.ink, fontWeight: '700', fontSize: 13 }, careMeta: { color: palette.muted, fontSize: 11, marginTop: 4 }, carePaw: { fontSize: 17, marginLeft: 8 }, strikethrough: { textDecorationLine: 'line-through' },
  tabBar: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: palette.line, paddingTop: 9, paddingBottom: Platform.OS === 'ios' ? 5 : 10 }, tabItem: { flex: 1, alignItems: 'center', gap: 2 }, tabIcon: { color: '#9B9D93', fontSize: 23, lineHeight: 25 }, tabLabel: { color: '#9B9D93', fontSize: 10, fontWeight: '600' }, tabActive: { color: palette.green, fontWeight: '800' },
  pageHeading: { marginTop: 20, marginBottom: 23 }, pageTitle: { color: palette.ink, fontSize: 29, fontWeight: '800', marginBottom: 5, letterSpacing: -0.5 }, detailCard: { backgroundColor: palette.card, borderWidth: 1, borderColor: palette.line, borderRadius: 20, padding: 12, marginBottom: 12 }, detailTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }, deleteIcon: { color: '#A8A89E', fontSize: 27, paddingHorizontal: 7 }, noteText: { borderTopWidth: 1, borderTopColor: palette.line, marginTop: 10, paddingTop: 10, color: palette.muted, fontSize: 12 },
  primaryButton: { backgroundColor: palette.green, minHeight: 54, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, marginTop: 8 }, primaryButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' }, buttonArrow: { position: 'absolute', right: 20, color: 'white', fontSize: 21 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000055' }, modalSheet: { backgroundColor: palette.cream, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 22, paddingTop: 19, paddingBottom: 28, maxHeight: '90%' }, modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }, modalTitle: { color: palette.ink, fontSize: 22, fontWeight: '800' }, modalClose: { width: 33, height: 33, borderRadius: 12, backgroundColor: '#EFECE5', alignItems: 'center', justifyContent: 'center' }, modalCloseText: { color: palette.ink, fontSize: 23, lineHeight: 26 },
  field: { marginBottom: 16 }, fieldLabel: { color: palette.muted, fontSize: 10, letterSpacing: 1.1, fontWeight: '800', marginBottom: 8 }, input: { backgroundColor: palette.card, borderWidth: 1, borderColor: palette.line, borderRadius: 13, paddingHorizontal: 14, paddingVertical: 13, color: palette.ink, fontSize: 14 }, multiline: { minHeight: 75, textAlignVertical: 'top' }, chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 }, chip: { paddingVertical: 9, paddingHorizontal: 15, borderRadius: 20, backgroundColor: palette.card, borderWidth: 1, borderColor: palette.line }, chipSelected: { backgroundColor: palette.paleGreen, borderColor: palette.green }, chipText: { color: palette.muted, fontWeight: '600', fontSize: 12 }, chipTextSelected: { color: palette.green, fontWeight: '800' }, modalSave: { marginTop: 6 }, modalHint: { color: palette.muted, lineHeight: 20, marginBottom: 12 },
});
