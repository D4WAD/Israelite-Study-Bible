import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { Button, useTopInset } from '@/components/ui';

export default function AccountDeleted() {
  const c = useColors();
  const top = useTopInset();
  return (
    <View style={[styles.wrap, { backgroundColor: c.background, paddingTop: top + 40 }]}>
      <Image source={require('@/assets/images/brand-512.png')} style={styles.logo} accessibilityLabel="Israelite Study Bible" />
      <Text accessibilityRole="header" style={[styles.title, { color: c.foreground }]}>Your account has been deleted</Text>
      <Text style={[styles.body, { color: c.mutedForeground }]}>
        Your notes, highlights, bookmarks and study progress were removed, and this device has been signed out. Public Scripture you downloaded for offline reading stays available. If you had an Apple subscription, cancel it in Apple settings to stop renewal.
      </Text>
      <Button title="Continue reading" icon="book-open" onPress={() => router.replace('/')} testID="deleted-continue" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', paddingHorizontal: 28, gap: 16 },
  logo: { width: 80, height: 80, borderRadius: 18 },
  title: { fontFamily: fonts.serifSemi, fontSize: 24, textAlign: 'center' },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, textAlign: 'center', maxWidth: 360 },
});
