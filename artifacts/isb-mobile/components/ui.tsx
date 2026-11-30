import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator, Animated, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type PressableProps, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';

export type IconName = React.ComponentProps<typeof Feather>['name'];

export function useTopInset() {
  const insets = useSafeAreaInsets();
  return Platform.OS === 'web' ? 67 : insets.top;
}
export const TAB_SPACE = Platform.OS === 'web' ? 110 : 120;

/** Custom header matching the website's sticky top bar: serif title, warm border. */
export function Header({ title, subtitle, back, right }: { title: string; subtitle?: string; back?: boolean; right?: React.ReactNode }) {
  const c = useColors();
  const top = useTopInset();
  return (
    <View style={[styles.header, { paddingTop: top + 8, backgroundColor: c.background, borderBottomColor: c.border }]}>
      {back ? (
        <IconButton icon="chevron-left" label="Back" testID="header-back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      ) : null}
      <View style={{ flex: 1, marginLeft: back ? 4 : 0 }}>
        <Text accessibilityRole="header" numberOfLines={1} style={[styles.headerTitle, { color: c.foreground }]}>{title}</Text>
        {subtitle ? <Text numberOfLines={1} style={[styles.headerSub, { color: c.mutedForeground }]}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function Tap({ onPress, style, children, haptic = true, disabled, ...rest }: PressableProps & { style?: StyleProp<ViewStyle>; haptic?: boolean; children: React.ReactNode }) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.spring(scale, { toValue: v, useNativeDriver: Platform.OS !== 'web', speed: 40, bounciness: 4 }).start();
  return (
    <Pressable
      accessibilityRole="button" disabled={disabled} {...rest}
      onPressIn={() => to(0.97)} onPressOut={() => to(1)}
      onPress={e => { if (haptic && Platform.OS !== 'web') void Haptics.selectionAsync(); onPress?.(e); }}
    >
      {({ pressed }) => (
        <Animated.View style={[style, { transform: [{ scale }], opacity: disabled ? 0.45 : pressed ? 0.85 : 1 }]}>{children}</Animated.View>
      )}
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, testID, active, size = 20 }: { icon: IconName; label: string; onPress: () => void; testID: string; active?: boolean; size?: number }) {
  const c = useColors();
  return (
    <Tap onPress={onPress} testID={testID} accessibilityLabel={label} hitSlop={6}
      style={[styles.iconBtn, { backgroundColor: active ? c.primary : 'transparent' }]}>
      <Feather name={icon} size={size} color={active ? c.primaryForeground : c.foreground} />
    </Tap>
  );
}

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
export function Button({ title, onPress, variant = 'primary', icon, loading, disabled, testID, style, small }: {
  title: string; onPress: () => void; variant?: Variant; icon?: IconName; loading?: boolean; disabled?: boolean; testID: string; style?: StyleProp<ViewStyle>; small?: boolean;
}) {
  const c = useColors();
  const bg = { primary: c.primary, secondary: c.secondary, outline: 'transparent', ghost: 'transparent', destructive: c.destructive }[variant];
  const fg = { primary: c.primaryForeground, secondary: c.secondaryForeground, outline: c.foreground, ghost: c.primary, destructive: c.destructiveForeground }[variant];
  return (
    <Tap onPress={onPress} disabled={disabled || loading} testID={testID} accessibilityLabel={title} accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      style={[styles.btn, small && styles.btnSmall, { backgroundColor: bg, borderColor: variant === 'outline' ? c.border : 'transparent', borderRadius: c.radius }, style]}>
      {loading ? <ActivityIndicator size="small" color={fg} /> : icon ? <Feather name={icon} size={small ? 14 : 16} color={fg} /> : null}
      <Text style={[styles.btnText, small && { fontSize: 13 }, { color: fg }]}>{title}</Text>
    </Tap>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border, borderRadius: c.radius + 3, shadowColor: c.shadow }, style]}>{children}</View>;
}

export function Chip({ label, selected, onPress, testID }: { label: string; selected?: boolean; onPress: () => void; testID: string }) {
  const c = useColors();
  return (
    <Tap onPress={onPress} testID={testID} accessibilityLabel={label} accessibilityState={{ selected: !!selected }}
      style={[styles.chip, { backgroundColor: selected ? c.primary : c.secondary, borderColor: selected ? c.primary : c.border }]}>
      <Text style={[styles.chipText, { color: selected ? c.primaryForeground : c.secondaryForeground }]}>{label}</Text>
    </Tap>
  );
}

export function Segmented<T extends string>({ options, value, onChange, testID }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; testID: string }) {
  const c = useColors();
  return (
    <View style={[styles.seg, { backgroundColor: c.muted, borderRadius: c.radius }]}>
      {options.map(o => (
        <Pressable key={o.value} onPress={() => onChange(o.value)} testID={`${testID}-${o.value}`} accessibilityRole="button"
          accessibilityState={{ selected: o.value === value }} accessibilityLabel={o.label}
          style={[styles.segItem, { borderRadius: c.radius - 2 }, o.value === value && { backgroundColor: c.card, shadowColor: c.shadow, shadowOpacity: 1, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } }]}>
          <Text style={[styles.segText, { color: o.value === value ? c.foreground : c.mutedForeground }]}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Field(props: TextInputProps & { testID: string }) {
  const c = useColors();
  return (
    <TextInput placeholderTextColor={c.mutedForeground} {...props}
      style={[styles.field, { borderColor: c.input, color: c.foreground, backgroundColor: c.card, borderRadius: c.radius }, props.style]} />
  );
}

export function SearchField({ value, onChangeText, placeholder, testID, onSubmit }: { value: string; onChangeText: (t: string) => void; placeholder: string; testID: string; onSubmit?: () => void }) {
  const c = useColors();
  return (
    <View style={[styles.search, { borderColor: c.input, backgroundColor: c.card, borderRadius: c.radius }]}>
      <Feather name="search" size={16} color={c.mutedForeground} />
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={c.mutedForeground}
        testID={testID} accessibilityLabel={placeholder} returnKeyType="search" onSubmitEditing={onSubmit} autoCorrect={false} autoCapitalize="none"
        style={[styles.searchInput, { color: c.foreground }]} />
      {value ? <Pressable onPress={() => onChangeText('')} accessibilityLabel="Clear search" testID={`${testID}-clear`} hitSlop={8}><Feather name="x" size={16} color={c.mutedForeground} /></Pressable> : null}
    </View>
  );
}

export function SectionLabel({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  return <Text style={[styles.section, { color: c.mutedForeground }, style]}>{children}</Text>;
}

export function Skeleton({ height = 16, width = '100%', style }: { height?: number; width?: number | `${number}%`; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  const pulse = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(pulse, { toValue: 0.5, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  return <Animated.View accessibilityLabel="Loading" style={[{ height, width, borderRadius: 6, backgroundColor: c.muted, opacity: pulse }, style]} />;
}
export function SkeletonLines({ count = 6 }: { count?: number }) {
  return <View style={{ gap: 12, paddingVertical: 8 }}>{Array.from({ length: count }, (_, i) => <Skeleton key={i} width={i % 3 === 2 ? '72%' : '100%'} />)}</View>;
}

export function ErrorState({ message, onRetry, testID = 'error-retry' }: { message: string; onRetry?: () => void; testID?: string }) {
  const c = useColors();
  return (
    <View style={styles.state} accessibilityRole="alert">
      <Feather name="cloud-off" size={28} color={c.mutedForeground} />
      <Text style={[styles.stateTitle, { color: c.foreground }]}>Couldn’t load this</Text>
      <Text style={[styles.stateBody, { color: c.mutedForeground }]}>{message}</Text>
      {onRetry ? <Button title="Try again" icon="refresh-cw" variant="outline" onPress={onRetry} testID={testID} small /> : null}
    </View>
  );
}
export function EmptyState({ icon, title, body, action }: { icon: IconName; title: string; body?: string; action?: React.ReactNode }) {
  const c = useColors();
  return (
    <View style={styles.state}>
      <View style={[styles.emptyIcon, { backgroundColor: c.secondary }]}><Feather name={icon} size={22} color={c.primary} /></View>
      <Text style={[styles.stateTitle, { color: c.foreground }]}>{title}</Text>
      {body ? <Text style={[styles.stateBody, { color: c.mutedForeground }]}>{body}</Text> : null}
      {action}
    </View>
  );
}

/** Bottom sheet built on Modal — keeps native slide feel and a scrim tap-to-close. */
export function Sheet({ visible, onClose, title, children, testID }: { visible: boolean; onClose: () => void; title: string; children: React.ReactNode; testID: string }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: c.overlay }]} onPress={onClose} accessibilityLabel="Close" testID={`${testID}-scrim`} />
        <View testID={testID} style={[styles.sheet, { backgroundColor: c.background, paddingBottom: Math.max(insets.bottom, Platform.OS === 'web' ? 34 : 12) }]}>
          <View style={[styles.grabber, { backgroundColor: c.border }]} />
          <View style={styles.sheetHead}>
            <Text accessibilityRole="header" style={[styles.sheetTitle, { color: c.foreground }]} numberOfLines={1}>{title}</Text>
            <IconButton icon="x" label="Close" onPress={onClose} testID={`${testID}-close`} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16 }}>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function Row({ icon, title, subtitle, onPress, testID, right }: { icon?: IconName; title: string; subtitle?: string; onPress?: () => void; testID: string; right?: React.ReactNode }) {
  const c = useColors();
  const body = (
    <View style={[styles.row, { borderBottomColor: c.border }]}>
      {icon ? <View style={[styles.rowIcon, { backgroundColor: c.secondary }]}><Feather name={icon} size={17} color={c.primary} /></View> : null}
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, { color: c.foreground }]}>{title}</Text>
        {subtitle ? <Text style={[styles.rowSub, { color: c.mutedForeground }]} numberOfLines={2}>{subtitle}</Text> : null}
      </View>
      {right ?? (onPress ? <Feather name="chevron-right" size={18} color={c.mutedForeground} /> : null)}
    </View>
  );
  return onPress ? <Tap onPress={onPress} testID={testID} accessibilityLabel={title}>{body}</Tap> : <View testID={testID}>{body}</View>;
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: StyleSheet.hairlineWidth, gap: 6 },
  headerTitle: { fontFamily: fonts.serifSemi, fontSize: 22, letterSpacing: -0.3 },
  headerSub: { fontFamily: fonts.sans, fontSize: 12.5, marginTop: 1 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  btn: { minHeight: 46, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1 },
  btnSmall: { minHeight: 36, paddingHorizontal: 12 },
  btnText: { fontFamily: fonts.sansSemi, fontSize: 15 },
  card: { borderWidth: 1, padding: 16, shadowOpacity: 1, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  chip: { paddingHorizontal: 14, minHeight: 34, borderRadius: 17, borderWidth: 1, justifyContent: 'center' },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 13.5 },
  seg: { flexDirection: 'row', padding: 3 },
  segItem: { flex: 1, minHeight: 36, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  segText: { fontFamily: fonts.sansSemi, fontSize: 13 },
  field: { borderWidth: 1, paddingHorizontal: 14, minHeight: 46, fontFamily: fonts.sans, fontSize: 15 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, paddingHorizontal: 12, minHeight: 46 },
  searchInput: { flex: 1, fontFamily: fonts.sans, fontSize: 15, paddingVertical: 10 },
  section: { fontFamily: fonts.sansSemi, fontSize: 11.5, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 8 },
  state: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24, gap: 10 },
  stateTitle: { fontFamily: fonts.serifSemi, fontSize: 18, textAlign: 'center' },
  stateBody: { fontFamily: fonts.sans, fontSize: 14, textAlign: 'center', lineHeight: 20, maxWidth: 320 },
  emptyIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '88%' },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, marginTop: 8 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 6, paddingBottom: 6 },
  sheetTitle: { flex: 1, fontFamily: fonts.serifSemi, fontSize: 19 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderBottomWidth: StyleSheet.hairlineWidth },
  rowIcon: { width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontFamily: fonts.sansMedium, fontSize: 15.5 },
  rowSub: { fontFamily: fonts.sans, fontSize: 13, marginTop: 2, lineHeight: 18 },
});
