import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { useAuth } from '@/lib/account-auth';
import { usePrefs } from '@/lib/prefs';
import { annualOffering, manageAppleSubscriptions, purchaseAnnual, purchaseUnavailableReason, purchasesAvailable, restoreAnnual } from '@/lib/billing';
import { errorMessage } from '@/lib/data';
import { Button, Card, ErrorState, Header, Skeleton } from '@/components/ui';

const FEATURES = [
  'Skip forward in the chronological study plan',
  'Premium study tools on the website and app',
  'Supports the continued work on the Israelite Study Bible',
];

export default function PremiumScreen() {
  const c = useColors();
  const { t } = usePrefs();
  const { user, ownerKey, refresh, login } = useAuth();
  const available = purchasesAvailable();
  const offering = useQuery({ queryKey: ['annual-offering', ownerKey], queryFn: annualOffering, enabled: available && !!user, retry: false });
  const [busy, setBusy] = useState<'buy' | 'restore' | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (kind: 'buy' | 'restore') => {
    setBusy(kind); setError(null); setResult(null);
    try {
      const status = kind === 'buy' ? await purchaseAnnual() : await restoreAnnual();
      await refresh().catch(() => {});
      setResult(status.expiresAt ? `Premium verified. Renews or expires ${new Date(status.expiresAt).toLocaleDateString()}.` : 'Premium verified for this account.');
    } catch (e) {
      const msg = errorMessage(e);
      if (/cancel/i.test(msg)) setError('Purchase cancelled. You have not been charged.');
      else setError(msg);
    } finally { setBusy(null); }
  };

  const premium = !!user?.isPremium;
  const status = typeof user?.billingStatus === 'string' ? user.billingStatus : null;
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={t.premium} />
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 60, gap: 18 }}>
        <View style={{ alignItems: 'center', gap: 10, paddingTop: 6 }}>
          <Image source={require('@/assets/images/brand-512.png')} style={{ width: 84, height: 84, borderRadius: 18 }} accessibilityLabel="Israelite Study Bible" />
          <Text style={[styles.title, { color: c.foreground }]}>Israelite Study Bible Premium</Text>
          <Text style={[styles.sub, { color: c.mutedForeground }]}>Annual subscription</Text>
        </View>
        <Card style={{ gap: 10 }}>
          {FEATURES.map(f => (
            <View key={f} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
              <Feather name="check" size={16} color={c.primary} style={{ marginTop: 3 }} />
              <Text style={[styles.body, { color: c.foreground, flex: 1 }]}>{f}</Text>
            </View>
          ))}
        </Card>

        {premium ? (
          <Card style={{ gap: 8, borderColor: c.primary }}>
            <Text style={[styles.status, { color: c.foreground }]}>Premium is active</Text>
            {status ? <Text style={[styles.small, { color: c.mutedForeground }]}>Status: {status}</Text> : null}
            <Text style={[styles.small, { color: c.mutedForeground }]}>Cancelling in Apple settings keeps Premium until the end of the paid period.</Text>
            {available ? <Button variant="outline" title="Manage subscription" icon="external-link" testID="premium-manage"
              onPress={() => manageAppleSubscriptions().catch(e => Alert.alert(t.premium, errorMessage(e)))} /> : null}
          </Card>
        ) : !user ? (
          <Card style={{ gap: 10 }}>
            <Text style={[styles.body, { color: c.foreground }]}>Sign in first so Premium is attached to your Israelite Study Bible account.</Text>
            <Button title={t.signIn} testID="premium-sign-in" onPress={() => login().catch(e => Alert.alert(t.signIn, errorMessage(e)))} />
          </Card>
        ) : !available ? (
          <Card><Text style={[styles.body, { color: c.mutedForeground }]} accessibilityRole="alert">{purchaseUnavailableReason()}</Text></Card>
        ) : offering.isLoading ? (
          <Card style={{ gap: 10 }}><Skeleton height={28} width="50%" /><Skeleton height={46} /></Card>
        ) : offering.isError ? (
          <ErrorState message={errorMessage(offering.error)} onRetry={() => offering.refetch()} testID="premium-offering-retry" />
        ) : offering.data ? (
          <Card style={{ gap: 12 }}>
            <Text style={[styles.price, { color: c.foreground }]}>{offering.data.product.priceString}<Text style={[styles.sub, { color: c.mutedForeground }]}> / year</Text></Text>
            {offering.data.product.description ? <Text style={[styles.small, { color: c.mutedForeground }]}>{offering.data.product.description}</Text> : null}
            <Button title={`Subscribe for ${offering.data.product.priceString}`} icon="award" loading={busy === 'buy'} disabled={!!busy} onPress={() => run('buy')} testID="premium-purchase" />
            <Text style={[styles.small, { color: c.mutedForeground }]}>Payment is charged to your Apple ID. The subscription renews yearly unless cancelled at least 24 hours before the end of the period.</Text>
          </Card>
        ) : null}

        {user && available && !premium ? (
          <Button variant="ghost" title="Restore purchases" icon="rotate-ccw" loading={busy === 'restore'} disabled={!!busy} onPress={() => run('restore')} testID="premium-restore" />
        ) : null}
        {result ? <Text style={[styles.body, { color: c.primary, textAlign: 'center' }]} accessibilityRole="alert">{result}</Text> : null}
        {error ? <Text style={[styles.body, { color: c.destructive, textAlign: 'center' }]} accessibilityRole="alert">{error}</Text> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.serifSemi, fontSize: 23, textAlign: 'center' },
  sub: { fontFamily: fonts.sans, fontSize: 14 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22 },
  small: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18 },
  status: { fontFamily: fonts.serifSemi, fontSize: 19 },
  price: { fontFamily: fonts.serifSemi, fontSize: 30 },
});
