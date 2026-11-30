import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View, type StyleProp, type TextStyle } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/account-auth';
import { usePrefs, transformSacredNames, type CustomSacredNames, type SacredNameStyle } from '@/lib/prefs';
import { openReader } from '@/lib/nav';
import { parseScriptureRef, translateReference } from '@/lib/scripture';
import { errorMessage } from '@/lib/data';
import en from '@/lib/content/i18n-en';
import es from '@/lib/content/i18n-es';
import { Tap } from '@/components/ui';

/** The website's full bilingual string table (copied verbatim from src/lib/i18n). */
export function useWeb() {
  const { language } = usePrefs();
  return { w: language === 'es' ? es : en, lang: language };
}
export const fmt = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

/** Same as website lib/sacred-names.ts transformDeep — keeps ids/slugs/scripture refs untouched. */
export function transformDeep<T>(obj: T, style: SacredNameStyle, custom?: CustomSacredNames): T {
  if (style === 'yahawah') return obj;
  if (typeof obj === 'string') return transformSacredNames(obj, style, custom) as T;
  if (Array.isArray(obj)) return obj.map(i => transformDeep(i, style, custom)) as T;
  if (obj && typeof obj === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) out[k] = ['slug', 'id', 'scriptures', 'calledIn', 'scripture'].includes(k) ? v : transformDeep(v, style, custom);
    return out as T;
  }
  return obj;
}
export function useDeep<T>(factory: () => T, deps: unknown[]): T {
  const { sacredNameStyle, customNames } = usePrefs();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => transformDeep(factory(), sacredNameStyle, customNames), [...deps, sacredNameStyle, customNames]);
}

/* ---------- CMS page-content overrides (same contract as web hooks/use-page-content) ---------- */
export function usePageContent(pageId: string) {
  const qc = useQueryClient();
  const { user, ownerKey } = useAuth();
  const key = ['page-content', pageId, ownerKey];
  const q = useQuery<Record<string, string>>({
    queryKey: key, staleTime: 300_000,
    queryFn: async () => {
      try { return await api<Record<string, string>>(`/api/page-content/${pageId}`); }
      catch { try { return await api<Record<string, string>>(`/api/page-content-public/${pageId}`); } catch { return {}; } }
    },
  });
  const save = useMutation({
    mutationFn: ({ sectionId, content }: { sectionId: string; content: string }) => api(`/api/page-content/${pageId}/${sectionId}`, { method: 'PUT', json: { content } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });
  const reset = useMutation({
    mutationFn: ({ sectionId }: { sectionId: string }) => api(`/api/page-content/${pageId}/${sectionId}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });
  return {
    overrides: q.data ?? {}, get: (id: string, d: string) => q.data?.[id] ?? d,
    save: save.mutateAsync, reset: reset.mutateAsync,
    canEdit: !!(user?.isAdmin || user?.isPremium), isAdmin: !!user?.isAdmin,
  };
}

const EditCtx = createContext<{ editMode: boolean; pageId: string } | null>(null);
export function EditScope({ pageId, editMode, children }: { pageId: string; editMode: boolean; children: React.ReactNode }) {
  return <EditCtx.Provider value={{ pageId, editMode }}>{children}</EditCtx.Provider>;
}

/** Edit-mode toggle shown in page headers for admins (global defaults) and premium users (personal overrides). */
export function EditToggle({ pageId, value, onChange }: { pageId: string; value: boolean; onChange: (v: boolean) => void }) {
  const c = useColors();
  const { w } = useWeb();
  const { canEdit, isAdmin } = usePageContent(pageId);
  if (!canEdit) return null;
  return (
    <Tap onPress={() => onChange(!value)} testID={`edit-mode-${pageId}`} accessibilityLabel={w.cms.editMode} accessibilityState={{ selected: value }}
      style={[styles.toggle, { backgroundColor: value ? c.primary : c.secondary, borderColor: c.border }]}>
      <Feather name="edit-3" size={14} color={value ? c.primaryForeground : c.primary} />
      <Text style={[styles.toggleText, { color: value ? c.primaryForeground : c.secondaryForeground }]}>{value ? (isAdmin ? 'Admin' : 'Personal') : w.cms.editMode}</Text>
    </Tap>
  );
}

export function EditableText({ sectionId, value, multiline, style, numberOfLines }: { sectionId: string; value?: string | null; multiline?: boolean; style?: StyleProp<TextStyle>; numberOfLines?: number }) {
  const ctx = useContext(EditCtx);
  const c = useColors();
  const { w } = useWeb();
  const { sn } = usePrefs();
  const pc = usePageContent(ctx?.pageId ?? '_');
  const current = ctx ? pc.get(sectionId, value ?? '') : value ?? '';
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(current);
  const [busy, setBusy] = useState(false);
  useEffect(() => setDraft(current), [current]);
  useEffect(() => { if (!ctx?.editMode) setEditing(false); }, [ctx?.editMode]);
  if (!value && !(ctx && sectionId in pc.overrides)) return null;
  if (!ctx?.editMode || !pc.canEdit) return <Text style={style} numberOfLines={numberOfLines} selectable testID={`text-${sectionId}`}>{sn(current)}</Text>;
  const run = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true);
    try { await fn(); setEditing(false); } catch (e) { Alert.alert(w.cms.error, errorMessage(e)); } finally { setBusy(false); }
    void msg;
  };
  if (!editing) {
    return (
      <Pressable onPress={() => setEditing(true)} testID={`edit-${sectionId}`} accessibilityRole="button" accessibilityLabel={`${w.cms.editingField}: ${current}`}>
        <Text style={[style, { textDecorationLine: 'underline', textDecorationStyle: 'dotted', textDecorationColor: c.primary }]}>{sn(current)}</Text>
      </Pressable>
    );
  }
  return (
    <View style={{ gap: 6 }}>
      <TextInput value={draft} onChangeText={setDraft} multiline={multiline} autoFocus testID={`input-${sectionId}`} accessibilityLabel={sectionId}
        style={[styles.input, { borderColor: c.primary, color: c.foreground, backgroundColor: c.card, minHeight: multiline ? 90 : 42 }]} />
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <SmallBtn label={w.cms.saveChanges} icon="check" disabled={busy} testID={`save-${sectionId}`} onPress={() => run(() => pc.save({ sectionId, content: draft }), w.cms.contentSaved)} />
        <SmallBtn label={w.cms.cancelEdit} icon="x" testID={`cancel-${sectionId}`} onPress={() => { setDraft(current); setEditing(false); }} />
        {sectionId in pc.overrides ? <SmallBtn label={w.cms.resetToDefault} icon="rotate-ccw" disabled={busy} testID={`reset-${sectionId}`} onPress={() => run(() => pc.reset({ sectionId }), w.cms.contentReset)} /> : null}
      </View>
    </View>
  );
}
function SmallBtn({ label, icon, onPress, testID, disabled }: { label: string; icon: React.ComponentProps<typeof Feather>['name']; onPress: () => void; testID: string; disabled?: boolean }) {
  const c = useColors();
  return (
    <Tap onPress={onPress} disabled={disabled} testID={testID} accessibilityLabel={label} style={[styles.small, { borderColor: c.border, backgroundColor: c.secondary }]}>
      <Feather name={icon} size={13} color={c.primary} /><Text style={[styles.smallText, { color: c.secondaryForeground }]}>{label}</Text>
    </Tap>
  );
}

/** Tappable scripture reference chips — opens the reader at book/chapter/verse, like the website's ScriptureLink. */
export function ScriptureRefs({ refs, label }: { refs: (string | undefined | null)[]; label?: string }) {
  const c = useColors();
  const { language } = usePrefs();
  const list = refs.filter((r): r is string => !!r);
  if (!list.length) return null;
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={[styles.refLabel, { color: c.mutedForeground }]}>{label}</Text> : null}
      <View style={styles.refs}>
        {list.map((r, i) => {
          const p = parseScriptureRef(r);
          const shown = translateReference(r, language);
          return (
            <Tap key={`${r}-${i}`} disabled={!p} haptic={false} onPress={() => p && openReader(p.bookId, p.chapter, p.verse)} testID={`scripture-ref-${r.replace(/\s+/g, '-')}`}
              accessibilityRole="link" accessibilityLabel={shown} style={[styles.ref, { borderColor: c.border, backgroundColor: c.secondary }]}>
              <Text style={[styles.refText, { color: p ? c.primary : c.mutedForeground }]}>{shown}</Text>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}
export function ScriptureRef({ r }: { r: string }) { return <ScriptureRefs refs={[r]} />; }

/** Expandable card used by every study-figure page. */
export function Expandable({ title, meta, badge, children, testID, defaultOpen }: { title: React.ReactNode; meta?: React.ReactNode; badge?: { label: string; tone?: 'good' | 'bad' | 'mixed' | 'neutral' }; children: React.ReactNode; testID: string; defaultOpen?: boolean }) {
  const c = useColors();
  const [open, setOpen] = useState(!!defaultOpen);
  const tone = badge?.tone === 'good' ? c.primary : badge?.tone === 'bad' ? c.destructive : badge?.tone === 'mixed' ? c.accentForeground : c.mutedForeground;
  return (
    <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
      <Pressable onPress={() => setOpen(o => !o)} testID={testID} accessibilityRole="button" accessibilityState={{ expanded: open }} style={styles.cardHead}>
        <View style={{ flex: 1, gap: 2 }}>
          {typeof title === 'string' ? <Text style={[styles.cardTitle, { color: c.foreground }]}>{title}</Text> : title}
          {meta ? (typeof meta === 'string' ? <Text style={[styles.meta, { color: c.mutedForeground }]}>{meta}</Text> : meta) : null}
        </View>
        {badge ? <View style={[styles.badge, { borderColor: tone }]}><Text style={[styles.badgeText, { color: tone }]}>{badge.label}</Text></View> : null}
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={18} color={c.mutedForeground} />
      </Pressable>
      {open ? <View style={styles.cardBody}>{children}</View> : null}
    </View>
  );
}

export function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  const c = useColors();
  return <View style={{ gap: 4 }}><Text style={[styles.refLabel, { color: c.mutedForeground }]}>{label}</Text>{children}</View>;
}

export const studyText = StyleSheet.create({
  body: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 22 },
  serif: { fontFamily: fonts.serif, fontSize: 15.5, lineHeight: 24 },
  quote: { fontFamily: fonts.serifItalic, fontSize: 16, lineHeight: 25 },
  title: { fontFamily: fonts.serifSemi, fontSize: 17 },
  lead: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21 },
});

const styles = StyleSheet.create({
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, minHeight: 34, borderRadius: 17, borderWidth: 1 },
  toggleText: { fontFamily: fonts.sansSemi, fontSize: 12.5 },
  input: { borderWidth: 1.5, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, fontFamily: fonts.sans, fontSize: 15, textAlignVertical: 'top' },
  small: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, minHeight: 32, borderRadius: 8, borderWidth: 1 },
  smallText: { fontFamily: fonts.sansSemi, fontSize: 12 },
  refs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  ref: { paddingHorizontal: 9, minHeight: 30, justifyContent: 'center', borderRadius: 7, borderWidth: 1 },
  refText: { fontFamily: fonts.sansMedium, fontSize: 12.5 },
  refLabel: { fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  card: { borderWidth: 1, borderRadius: 12, marginBottom: 10, overflow: 'hidden' },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  cardTitle: { fontFamily: fonts.serifSemi, fontSize: 16.5 },
  meta: { fontFamily: fonts.sans, fontSize: 12.5 },
  badge: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontFamily: fonts.sansSemi, fontSize: 11 },
  cardBody: { paddingHorizontal: 14, paddingBottom: 14, gap: 12 },
});
