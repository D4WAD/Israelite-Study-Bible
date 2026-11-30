import React from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/lib/account-auth';
import { usePremiumPanels } from '@/lib/panels';
import { errorMessage } from '@/lib/data';
import { Button, EmptyState, SkeletonLines } from '@/components/ui';
import { View } from 'react-native';

/** Real premium gating — same rule as the website: admins/premium always, others only when the admin left the panel free. */
export function PanelGate({ panel, needsAccount = true, es, label, children }: { panel: string; needsAccount?: boolean; es: boolean; label: string; children: React.ReactNode }) {
  const { user, isLoading, login } = useAuth();
  const p = usePremiumPanels();
  if (isLoading || p.isLoading) return <View style={{ padding: 16 }}><SkeletonLines count={6} /></View>;
  if (needsAccount && !user) return <EmptyState icon="log-in" title={es ? `Inicia sesión para usar ${label}` : `Sign in to use ${label}`}
    action={<Button title={es ? 'Iniciar sesión' : 'Sign In'} icon="log-in" onPress={() => void login().catch(e => Alert.alert(errorMessage(e)))} testID="gate-sign-in" />} />;
  if (!p.canAccessPanel(panel)) return <EmptyState icon="lock" title={es ? 'Acceso Premium' : 'Premium Access'}
    body={es ? `${label} está disponible solo para usuarios premium y administradores.` : `${label} is available to premium users and admins only.`}
    action={<Button title={es ? 'Ver Premium' : 'View Premium'} icon="award" onPress={() => router.push('/premium')} testID="gate-premium" />} />;
  return <>{children}</>;
}
