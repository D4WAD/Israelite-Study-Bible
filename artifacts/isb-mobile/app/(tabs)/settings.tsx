import React, { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { useAuth } from '@/lib/account-auth';
import { usePrefs, VERSION_LABELS, type CustomSacredNames } from '@/lib/prefs';
import { errorMessage } from '@/lib/data';
import { Button, Card, Field, IconButton, Row, SectionLabel, Segmented, TAB_SPACE, useTopInset } from '@/components/ui';

export default function SettingsScreen() {
  const c = useColors();
  const top = useTopInset();
  const p = usePrefs();
  const { t } = p;
  const { user, isLoading, offline, error, login, logout, deleteAccount } = useAuth();
  const [busy, setBusy] = useState<'in' | 'out' | 'delete' | null>(null);
  const [names, setNames] = useState<CustomSacredNames>(p.customNames);
  useEffect(() => setNames(p.customNames), [p.customNames]);

  const act = async (kind: 'in' | 'out' | 'delete', fn: () => Promise<void>, after?: () => void) => {
    setBusy(kind);
    try { await fn(); after?.(); } catch (e) { Alert.alert(t.account, errorMessage(e)); } finally { setBusy(null); }
  };
  const confirmDelete = () => Alert.alert(t.deleteAccount, t.deleteConfirm, [
    { text: t.cancel, style: 'cancel' },
    { text: t.deleteAccount, style: 'destructive', onPress: () => void act('delete', deleteAccount, () => router.replace('/account-deleted')) },
  ]);
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email || (p.language === 'es' ? 'Sesión iniciada' : 'Signed in');
  const initials = (fullName.match(/\b\w/g) ?? ['I']).slice(0, 2).join('').toUpperCase();

  return (
    <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={{ paddingTop: top + 12, paddingHorizontal: 16, paddingBottom: TAB_SPACE, gap: 22 }}
      keyboardShouldPersistTaps="handled">
      <Text accessibilityRole="header" style={[styles.h1, { color: c.foreground }]}>{t.settings}</Text>

      <View>
        <SectionLabel>{t.account}</SectionLabel>
        <Card style={{ gap: 14 }}>
          {user ? (
            <>
              <View style={styles.profile}>
                {user.profileImageUrl ? <Image source={{ uri: user.profileImageUrl }} style={styles.avatar} accessibilityLabel={fullName} /> : (
                  <View style={[styles.avatar, { backgroundColor: c.secondary, alignItems: 'center', justifyContent: 'center' }]}>
                    <Text style={[styles.initials, { color: c.primary }]}>{initials}</Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: c.foreground }]}>{fullName}</Text>
                  {user.email ? <Text style={[styles.small, { color: c.mutedForeground }]}>{user.email}</Text> : null}
                  <Text style={[styles.small, { color: c.primary }]}>{[user.isPremium ? 'Premium' : null, user.isAdmin ? 'Admin' : null, offline ? 'Offline' : null].filter(Boolean).join(' · ')}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                <Button small variant="outline" icon="repeat" title={p.language === 'es' ? 'Cambiar de cuenta' : 'Switch account'} loading={busy === 'in'} disabled={!!busy} testID="account-switch" onPress={() => void act('in', login)} />
                <Button small variant="outline" icon="log-out" title={t.signOut} loading={busy === 'out'} disabled={!!busy} testID="account-sign-out" onPress={() => void act('out', logout)} />
              </View>
            </>
          ) : (
            <>
              <Text style={[styles.body, { color: c.mutedForeground }]}>{t.signInToSave}</Text>
              <Button title={t.signIn} icon="log-in" loading={busy === 'in' || isLoading} testID="account-sign-in" onPress={() => void act('in', login)} />
            </>
          )}
          {error ? <Text style={[styles.small, { color: c.destructive }]} accessibilityRole="alert">{error}</Text> : null}
        </Card>
      </View>

      <View>
        <Button variant="outline" icon="sliders" title={p.language === 'es' ? 'Personalizar: colores, voz, guía y diseño' : 'Customize: colours, voice, guide and layout'} onPress={() => router.push('/customize')} testID="settings-open-customize" style={{ marginBottom: 14 }} />
        <SectionLabel>{t.language}</SectionLabel>
        <Segmented value={p.language} onChange={p.setLanguage} testID="pref-language" options={[{ value: 'en', label: 'English' }, { value: 'es', label: 'Español' }]} />
        <Text style={[styles.small, { color: c.mutedForeground, marginTop: 8 }]}>{t.version}: {VERSION_LABELS[p.version]}</Text>
      </View>

      <View>
        <SectionLabel>{t.sacredNames}</SectionLabel>
        <Segmented value={p.sacredNameStyle} onChange={p.setSacredNameStyle} testID="pref-sacred" options={[
          { value: 'yahawah', label: 'Yahawah' }, { value: 'yahuah', label: 'Yahuah' }, { value: 'custom', label: t.customNames },
        ]} />
        <Text style={[styles.sample, { color: c.foreground }]}>{p.sn('Yahawah Ahlahayam · Yahawashi · Yasharahla')}</Text>
        {p.sacredNameStyle === 'custom' ? (
          <Card style={{ gap: 10, marginTop: 6 }}>
            {(['god', 'messiah', 'elohim', 'israel'] as const).map(k => (
              <View key={k} style={{ gap: 4 }}>
                <Text style={[styles.small, { color: c.mutedForeground }]}>{t[k]}</Text>
                <Field value={names[k]} onChangeText={v => setNames(n => ({ ...n, [k]: v }))} testID={`custom-${k}`} accessibilityLabel={t[k]} autoCapitalize="words" />
              </View>
            ))}
            <Button title={t.save} testID="custom-save" onPress={() => p.setCustomNames({ god: names.god.trim(), messiah: names.messiah.trim(), elohim: names.elohim.trim(), israel: names.israel.trim() })} />
          </Card>
        ) : null}
      </View>

      <View>
        <SectionLabel>{t.theme}</SectionLabel>
        <Segmented value={p.theme} onChange={p.setTheme} testID="pref-theme" options={[{ value: 'system', label: t.system }, { value: 'light', label: t.light }, { value: 'dark', label: t.dark }]} />
      </View>

      <View>
        <SectionLabel>{t.textSize}</SectionLabel>
        <Card style={styles.sizeRow}>
          <IconButton icon="minus" label="Smaller text" onPress={() => p.setFontScale(p.fontScale - 0.1)} testID="font-smaller" />
          <Text style={[styles.preview, { color: c.foreground, fontSize: 18 * p.fontScale }]} numberOfLines={2}>{p.language === 'es' ? 'En el principio' : 'In the beginning'}</Text>
          <IconButton icon="plus" label="Larger text" onPress={() => p.setFontScale(p.fontScale + 0.1)} testID="font-larger" />
        </Card>
      </View>

      <Card style={{ paddingVertical: 0 }}>
        <Row icon="award" title={t.premium} onPress={() => router.push('/premium')} testID="settings-premium" />
        <Row icon="download-cloud" title={t.offlineLibrary} onPress={() => router.push('/offline-library')} testID="settings-offline" />
      </Card>

      {user ? (
        <Card style={{ gap: 6 }}>
          <Text style={{ fontFamily: fonts.sansSemi, fontSize: 14, color: c.foreground }}>{p.language === 'es' ? 'Suscripciones de Apple' : 'Apple subscriptions'}</Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: c.mutedForeground }}>{p.language === 'es' ? 'Eliminar tu cuenta no cancela una suscripción del App Store. Cancélala primero en Ajustes, luego tu Apple ID y luego Suscripciones.' : 'Deleting your account does not cancel an App Store subscription. Cancel it first in Settings, then your Apple ID, then Subscriptions.'}</Text>
          <Button small variant="outline" icon="external-link" title={p.language === 'es' ? 'Administrar suscripciones' : 'Manage subscriptions'} onPress={() => void Linking.openURL('https://apps.apple.com/account/subscriptions')} testID="manage-apple-subscriptions" />
        </Card>
      ) : null}
      {user ? (
        <Button variant="destructive" icon="trash-2" title={t.deleteAccount} loading={busy === 'delete'} disabled={!!busy} onPress={confirmDelete} testID="account-delete" />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: fonts.serifSemi, fontSize: 30, letterSpacing: -0.4 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 54, height: 54, borderRadius: 27 },
  initials: { fontFamily: fonts.sansBold, fontSize: 18 },
  name: { fontFamily: fonts.serifSemi, fontSize: 18 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 21 },
  small: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 17 },
  sample: { fontFamily: fonts.serif, fontSize: 15, marginTop: 10 },
  sizeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10 },
  preview: { flex: 1, fontFamily: fonts.serif, textAlign: 'center' },
});
