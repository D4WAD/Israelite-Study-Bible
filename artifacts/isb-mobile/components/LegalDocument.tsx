import React, { useRef } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { legalContact, legalDocuments, legalOperator, legalUpdated } from '@/lib/content/legal-content';
import { Header, Tap } from '@/components/ui';

/** Native rendering of the website's legal pages — text comes verbatim from lib/legal-content.ts. */
export function LegalDocument({ id }: { id: 'privacy' | 'terms' }) {
  const c = useColors();
  const doc = legalDocuments[id];
  const other = id === 'privacy' ? 'terms' : 'privacy';
  const scroll = useRef<React.ElementRef<typeof ScrollView>>(null);
  const offsets = useRef<Record<string, number>>({});
  const mail = () => void Linking.openURL(`mailto:${legalContact}`);
  const Para = ({ text }: { text: string }) => {
    const parts = text.split(legalContact);
    return (
      <Text style={[styles.prose, { color: c.foreground }]} selectable>
        {parts.map((p, i) => <Text key={i}>{p}{i < parts.length - 1 ? <Text onPress={mail} style={{ color: c.primary, textDecorationLine: 'underline' }}>{legalContact}</Text> : null}</Text>)}
      </Text>
    );
  };
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Header back title={doc.title} />
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        <Text style={[styles.eyebrow, { color: c.primary }]}>ISRAELITE STUDY BIBLE</Text>
        <Text accessibilityRole="header" style={[styles.h1, { color: c.foreground }]}>{doc.title}</Text>
        <Text style={[styles.desc, { color: c.mutedForeground }]}>{doc.description}</Text>
        <Text style={[styles.date, { color: c.mutedForeground }]}>Effective / last updated <Text style={{ color: c.foreground, fontFamily: fonts.sansSemi }}>{legalUpdated}</Text></Text>
        <View style={[styles.notice, { borderColor: c.border, backgroundColor: c.secondary }]} accessibilityLabel="Legal information notice">
          <Text style={[styles.prose, { color: c.secondaryForeground, fontSize: 13.5 }]}>This is an informational template and is not legal advice. Have an attorney review it for your circumstances before relying on it.</Text>
        </View>
        <View style={[styles.toc, { borderColor: c.border, backgroundColor: c.card }]}>
          <Text style={[styles.tocHead, { color: c.foreground }]}>ON THIS PAGE</Text>
          {doc.sections.map(s => (
            <Tap key={s.id} haptic={false} onPress={() => scroll.current?.scrollTo({ y: (offsets.current[s.id] ?? 0) - 10, animated: true })} testID={`toc-${s.id}`} accessibilityRole="link">
              <Text style={[styles.tocItem, { color: c.mutedForeground }]}>{s.title}</Text>
            </Tap>
          ))}
        </View>
        {doc.sections.map(s => (
          <View key={s.id} onLayout={e => { offsets.current[s.id] = e.nativeEvent.layout.y; }} style={[styles.section, { borderBottomColor: c.border }]}>
            <Text accessibilityRole="header" style={[styles.h2, { color: c.foreground }]}>{s.title}</Text>
            <View style={{ gap: 12 }}>
              {s.paragraphs.map((p, i) => <Para key={i} text={p} />)}
              {s.bullets?.map((b, i) => <View key={`b${i}`} style={{ flexDirection: 'row', gap: 8 }}><Text style={{ color: c.primary }}>•</Text><View style={{ flex: 1 }}><Para text={b} /></View></View>)}
            </View>
          </View>
        ))}
        <View style={[styles.contact, { borderColor: c.border, backgroundColor: c.card }]}>
          <Text style={[styles.eyebrow, { color: c.primary }]}>QUESTIONS OR REQUESTS</Text>
          <Text style={[styles.h2, { color: c.foreground, marginBottom: 4 }]}>Contact the operator</Text>
          <Text style={[styles.prose, { color: c.mutedForeground }]}>{legalOperator} · Israelite Study Bible</Text>
          <Tap onPress={mail} testID="legal-contact" accessibilityRole="link"><Text style={[styles.prose, { color: c.primary, textDecorationLine: 'underline' }]}>{legalContact}</Text></Tap>
        </View>
        <View style={{ flexDirection: 'row', gap: 18, marginTop: 24, flexWrap: 'wrap' }}>
          <Tap onPress={() => router.replace(`/${other}`)} testID={`legal-to-${other}`} accessibilityRole="link"><Text style={[styles.tocItem, { color: c.primary }]}>{legalDocuments[other].title}</Text></Tap>
          <Tap onPress={() => router.navigate('/')} testID="legal-home" accessibilityRole="link"><Text style={[styles.tocItem, { color: c.mutedForeground }]}>Return to Israelite Study Bible</Text></Tap>
        </View>
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  eyebrow: { fontFamily: fonts.sansBold, fontSize: 11, letterSpacing: 1.8 },
  h1: { fontFamily: fonts.serif, fontSize: 38, lineHeight: 42, letterSpacing: -1.2, marginTop: 10, marginBottom: 8 },
  desc: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 26 },
  date: { fontFamily: fonts.sans, fontSize: 12.5, marginTop: 12 },
  notice: { borderWidth: 1, borderRadius: 9, padding: 14, marginVertical: 22 },
  toc: { borderWidth: 1, borderRadius: 10, padding: 14, gap: 8, marginBottom: 26 },
  tocHead: { fontFamily: fonts.sansBold, fontSize: 11.5, letterSpacing: 1.1 },
  tocItem: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20 },
  section: { borderBottomWidth: StyleSheet.hairlineWidth, paddingBottom: 26, marginBottom: 24 },
  h2: { fontFamily: fonts.serifSemi, fontSize: 21, lineHeight: 28, marginBottom: 12 },
  prose: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 26 },
  contact: { borderWidth: 1, borderRadius: 11, padding: 18, gap: 4 },
});
