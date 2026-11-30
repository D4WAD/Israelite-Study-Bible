import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import { router, type Href } from 'expo-router';
import { useAuth, useClerk, useSignIn, useSignUp, useSSO } from '@clerk/expo';
import { useColors } from '@/hooks/useColors';
import { fonts } from '@/constants/colors';
import { usePrefs } from '@/lib/prefs';
import { Button, Field, IconButton, Tap, useTopInset } from '@/components/ui';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';

WebBrowser.maybeCompleteAuthSession();

type Mode = 'sign-in' | 'sign-up';
type Stage = 'start' | 'verify-signup' | 'signin-code' | 'mfa' | 'reset-request' | 'reset-code' | 'reset-password' | 'continue' | 'task';

const T = {
  en: {
    eyebrow: 'Israelite Study Bible', back: 'Back to reading',
    signInTitle: 'Return to your study', signInSub: 'Sign in to sync notes, highlights and progress.',
    signUpTitle: 'Begin your study account', signUpSub: 'Save notes, plans and highlights across devices.',
    email: 'Email address', password: 'Password', code: 'Verification code', newPassword: 'New password',
    continue: 'Continue', createAccount: 'Create account', verify: 'Verify', resend: 'Send a new code', resent: 'A new code is on its way.',
    google: 'Continue with Google', apple: 'Continue with Apple', or: 'or',
    noAccount: 'New here?', haveAccount: 'Already have an account?', signUp: 'Create an account', signIn: 'Sign in',
    forgot: 'Forgot password?', startOver: 'Start over',
    verifyTitle: 'Check your inbox', verifySub: (e: string) => `We sent a six-digit code to ${e}.`,
    mfaTitle: 'Second step', mfaSub: 'Enter the code from your authenticator app, a backup code, or the code sent to your email.',
    useBackup: 'Use a backup code', useTotp: 'Use authenticator code', useEmail: 'Email me a code',
    resetTitle: 'Reset your password', resetSub: 'We will email you a code to choose a new password.', sendCode: 'Send code',
    newPwTitle: 'Choose a new password', save: 'Save and sign in',
    continueTitle: 'Almost there', continueSub: 'Your account needs a few more details before it is ready.',
    acceptLegal: 'I accept the Terms and Privacy Policy', username: 'Username', firstName: 'First name', lastName: 'Last name',
    unsupported: (f: string) => `This account requires "${f}", which cannot be completed in the app yet.`,
    taskTitle: 'One more step', taskSub: (k: string) => `Your session needs "${k}" before it can open. Finish it on the website, then sign in again.`,
    signOut: 'Sign out and start over',
    incomplete: 'Sign-in could not be completed. Please try again.', generic: 'Something went wrong. Please try again.',
    cancelled: 'Sign-in was cancelled.',
    legalA: 'By continuing you agree to the ', terms: 'Terms', legalB: ' and ', privacy: 'Privacy Policy',
  },
  es: {
    eyebrow: 'Biblia de Estudio Israelita', back: 'Volver a la lectura',
    signInTitle: 'Vuelve a tu estudio', signInSub: 'Inicia sesión para sincronizar notas, resaltados y progreso.',
    signUpTitle: 'Crea tu cuenta de estudio', signUpSub: 'Guarda notas, planes y resaltados en todos tus dispositivos.',
    email: 'Correo electrónico', password: 'Contraseña', code: 'Código de verificación', newPassword: 'Nueva contraseña',
    continue: 'Continuar', createAccount: 'Crear cuenta', verify: 'Verificar', resend: 'Enviar un código nuevo', resent: 'Te enviamos un código nuevo.',
    google: 'Continuar con Google', apple: 'Continuar con Apple', or: 'o',
    noAccount: '¿Eres nuevo?', haveAccount: '¿Ya tienes una cuenta?', signUp: 'Crear una cuenta', signIn: 'Iniciar sesión',
    forgot: '¿Olvidaste tu contraseña?', startOver: 'Empezar de nuevo',
    verifyTitle: 'Revisa tu correo', verifySub: (e: string) => `Enviamos un código de seis dígitos a ${e}.`,
    mfaTitle: 'Segundo paso', mfaSub: 'Ingresa el código de tu app de autenticación, un código de respaldo o el código enviado a tu correo.',
    useBackup: 'Usar código de respaldo', useTotp: 'Usar código de autenticador', useEmail: 'Enviarme un código',
    resetTitle: 'Restablecer contraseña', resetSub: 'Te enviaremos un código para elegir una nueva contraseña.', sendCode: 'Enviar código',
    newPwTitle: 'Elige una nueva contraseña', save: 'Guardar e iniciar sesión',
    continueTitle: 'Casi listo', continueSub: 'Tu cuenta necesita algunos datos más.',
    acceptLegal: 'Acepto los Términos y la Política de privacidad', username: 'Usuario', firstName: 'Nombre', lastName: 'Apellido',
    unsupported: (f: string) => `Esta cuenta requiere "${f}", que aún no se puede completar en la app.`,
    taskTitle: 'Un paso más', taskSub: (k: string) => `Tu sesión necesita "${k}" antes de abrirse. Complétalo en el sitio web y vuelve a iniciar sesión.`,
    signOut: 'Cerrar sesión y empezar de nuevo',
    incomplete: 'No se pudo completar el inicio de sesión. Inténtalo de nuevo.', generic: 'Algo salió mal. Inténtalo de nuevo.',
    cancelled: 'Se canceló el inicio de sesión.',
    legalA: 'Al continuar aceptas los ', terms: 'Términos', legalB: ' y la ', privacy: 'Política de privacidad',
  },
};

function msg(e: unknown, fallback: string): string {
  if (!e) return fallback;
  const x = e as { longMessage?: string; message?: string; errors?: { longMessage?: string; message?: string }[] };
  return x.errors?.[0]?.longMessage ?? x.errors?.[0]?.message ?? x.longMessage ?? x.message ?? fallback;
}
const snakeToCamel = (s: string) => s.replace(/([-_][a-z])/g, m => m.toUpperCase().replace(/-|_/, ''));

export function ClerkAuthScreen({ mode }: { mode: Mode }) {
  const c = useColors();
  const top = useTopInset();
  const { language } = usePrefs();
  const t = T[language === 'es' ? 'es' : 'en'];
  const { isLoaded, isSignedIn } = useAuth();
  const clerk = useClerk();
  const { signIn, errors: inErrors, fetchStatus: inStatus } = useSignIn();
  const { signUp, errors: upErrors, fetchStatus: upStatus } = useSignUp();
  const { startSSOFlow } = useSSO();

  const [stage, setStage] = useState<Stage>('start');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [mfaKind, setMfaKind] = useState<'totp' | 'backup' | 'email'>('totp');
  const [extra, setExtra] = useState<Record<string, string>>({});
  const [legal, setLegal] = useState(false);
  const [taskKey, setTaskKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [ssoBusy, setSsoBusy] = useState<null | 'google' | 'apple'>(null);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    void WebBrowser.warmUpAsync();
    return () => { void WebBrowser.coolDownAsync(); };
  }, []);

  // Already signed in (e.g. returning to this route) — go to reader.
  useEffect(() => { if (isSignedIn && stage !== 'task') router.replace('/'); }, [isSignedIn, stage]);

  const busy = !isLoaded || inStatus === 'fetching' || upStatus === 'fetching' || !!ssoBusy;
  type InKey = keyof typeof inErrors.fields;
  type UpKey = keyof typeof upErrors.fields;
  const fieldErr = (k: string): string | undefined => {
    const a = k in inErrors.fields ? inErrors.fields[k as InKey]?.message : undefined;
    const b = k in upErrors.fields ? upErrors.fields[k as UpKey]?.message : undefined;
    return mode === 'sign-up' ? b ?? a : a ?? b;
  };
  const reset = (s: Stage = 'start') => { setError(null); setNote(null); setCode(''); setStage(s); };

  type Navigate = NonNullable<NonNullable<Parameters<typeof signIn.finalize>[0]>['navigate']>;
  const navigate: Navigate = ({ session, decorateUrl }) => {
    if (session?.currentTask) { setTaskKey(session.currentTask.key ?? 'task'); setStage('task'); return; }
    const url = decorateUrl('/');
    if (url.startsWith('http') && Platform.OS === 'web') window.location.href = url;
    else router.replace((url.startsWith('http') ? '/' : url) as Href);
  };
  const finalizeIn = async () => { const { error: e } = await signIn.finalize({ navigate }); if (e) setError(msg(e, t.generic)); };
  const finalizeUp = async () => { const { error: e } = await signUp.finalize({ navigate }); if (e) setError(msg(e, t.generic)); };

  const routeSignIn = async () => {
    if (signIn.status === 'complete') return finalizeIn();
    if (signIn.status === 'needs_second_factor') {
      const kinds = signIn.supportedSecondFactors.map(f => f.strategy);
      if (kinds.includes('totp')) setMfaKind('totp');
      else if (kinds.includes('email_code')) { setMfaKind('email'); await signIn.mfa.sendEmailCode(); }
      else setMfaKind('backup');
      return setStage('mfa');
    }
    if (signIn.status === 'needs_client_trust') {
      const hasEmail = signIn.supportedSecondFactors.some(f => f.strategy === 'email_code');
      if (hasEmail) { await signIn.mfa.sendEmailCode(); setMfaKind('email'); return setStage('mfa'); }
      setMfaKind('totp'); return setStage('mfa');
    }
    if (signIn.status === 'needs_first_factor') {
      await signIn.emailCode.sendCode(); return setStage('signin-code');
    }
    setError(t.incomplete);
  };

  const routeSignUp = async () => {
    if (signUp.status === 'complete') return finalizeUp();
    if (signUp.status === 'missing_requirements') {
      if (signUp.unverifiedFields.includes('email_address') && signUp.missingFields.length === 0) {
        await signUp.verifications.sendEmailCode(); return setStage('verify-signup');
      }
      return setStage('continue');
    }
    setError(t.incomplete);
  };

  const submitStart = async () => {
    setError(null); setNote(null);
    try {
      if (mode === 'sign-in') {
        const { error: e } = await signIn.password({ emailAddress: email.trim(), password });
        if (e) return setError(msg(e, t.generic));
        await routeSignIn();
      } else {
        const { error: e } = await signUp.password({ emailAddress: email.trim(), password });
        if (e) return setError(msg(e, t.generic));
        const { error: e2 } = await signUp.verifications.sendEmailCode();
        if (e2) return setError(msg(e2, t.generic));
        setStage('verify-signup');
      }
    } catch (e) { setError(msg(e, t.generic)); }
  };

  const submitCode = async () => {
    setError(null); setNote(null);
    try {
      if (stage === 'verify-signup') {
        const { error: e } = await signUp.verifications.verifyEmailCode({ code: code.trim() });
        if (e) return setError(msg(e, t.generic));
        return routeSignUp();
      }
      if (stage === 'signin-code') {
        const { error: e } = await signIn.emailCode.verifyCode({ code: code.trim() });
        if (e) return setError(msg(e, t.generic));
        return routeSignIn();
      }
      if (stage === 'mfa') {
        const r = mfaKind === 'totp' ? await signIn.mfa.verifyTOTP({ code: code.trim() })
          : mfaKind === 'backup' ? await signIn.mfa.verifyBackupCode({ code: code.trim() })
          : await signIn.mfa.verifyEmailCode({ code: code.trim() });
        if (r.error) return setError(msg(r.error, t.generic));
        return routeSignIn();
      }
      if (stage === 'reset-code') {
        const { error: e } = await signIn.resetPasswordEmailCode.verifyCode({ code: code.trim() });
        if (e) return setError(msg(e, t.generic));
        setCode(''); return setStage('reset-password');
      }
    } catch (e) { setError(msg(e, t.generic)); }
  };

  const resend = async () => {
    setError(null);
    try {
      const r = stage === 'verify-signup' ? await signUp.verifications.sendEmailCode()
        : stage === 'signin-code' ? await signIn.emailCode.sendCode()
        : stage === 'reset-code' ? await signIn.resetPasswordEmailCode.sendCode()
        : await signIn.mfa.sendEmailCode();
      if (r.error) setError(msg(r.error, t.generic)); else setNote(t.resent);
    } catch (e) { setError(msg(e, t.generic)); }
  };

  const requestReset = async () => {
    setError(null);
    try {
      const { error: e } = await signIn.create({ identifier: email.trim() });
      if (e) return setError(msg(e, t.generic));
      const { error: e2 } = await signIn.resetPasswordEmailCode.sendCode();
      if (e2) return setError(msg(e2, t.generic));
      setStage('reset-code');
    } catch (e) { setError(msg(e, t.generic)); }
  };

  const submitNewPassword = async () => {
    setError(null);
    try {
      const { error: e } = await signIn.resetPasswordEmailCode.submitPassword({ password });
      if (e) return setError(msg(e, t.generic));
      await routeSignIn();
    } catch (e) { setError(msg(e, t.generic)); }
  };

  const submitContinue = async () => {
    setError(null);
    try {
      const v = (f: string) => (extra[snakeToCamel(f)] ?? '').trim();
      const mf = signUp.missingFields;
      const params: NonNullable<Parameters<typeof signUp.update>[0]> = {
        ...(mf.includes('legal_accepted') ? { legalAccepted: legal } : {}),
        ...(mf.includes('username') ? { username: v('username') } : {}),
        ...(mf.includes('first_name') ? { firstName: v('first_name') } : {}),
        ...(mf.includes('last_name') ? { lastName: v('last_name') } : {}),
        ...(mf.includes('password') ? { password: v('password') } : {}),
      };
      const { error: e } = await signUp.update(params);
      if (e) return setError(msg(e, t.generic));
      await routeSignUp();
    } catch (e) { setError(msg(e, t.generic)); }
  };

  const sso = async (provider: 'google' | 'apple') => {
    setError(null); setSsoBusy(provider);
    try {
      const res = await startSSOFlow({ strategy: provider === 'google' ? 'oauth_google' : 'oauth_apple', redirectUrl: AuthSession.makeRedirectUri() });
      if (res.createdSessionId && res.setActive) {
        await res.setActive({ session: res.createdSessionId, navigate });
      } else if (res.signUp?.status === 'missing_requirements') {
        setStage('continue');
      } else if (res.signIn?.status === 'needs_second_factor' || res.signIn?.status === 'needs_client_trust') {
        await routeSignIn();
      } else if (res.authSessionResult && res.authSessionResult.type !== 'success') {
        setError(t.cancelled);
      } else {
        setError(t.incomplete);
      }
    } catch (e) { setError(msg(e, t.generic)); }
    finally { setSsoBusy(null); }
  };

  const goOther = () => { reset(); router.replace(mode === 'sign-in' ? '/sign-up' : '/sign-in'); };
  const back = () => {
    if (stage !== 'start') { if (stage === 'mfa' || stage === 'signin-code' || stage.startsWith('reset')) void signIn.reset(); reset(); return; }
    router.canGoBack() ? router.back() : router.replace('/');
  };

  const inputStyle = { fontSize: 16 };
  const ErrorLine = ({ text }: { text?: string | null }) => text ? (
    <View style={s.errRow} accessibilityLiveRegion="polite"><Feather name="alert-circle" size={14} color={c.destructive} /><Text style={[s.err, { color: c.destructive }]}>{text}</Text></View>
  ) : null;
  const Label = ({ children }: { children: string }) => <Text style={[s.label, { color: c.foreground }]}>{children}</Text>;

  const codeBlock = (title: string, sub: string, canResend: boolean) => (
    <>
      <Heading title={title} sub={sub} />
      <Label>{t.code}</Label>
      <Field value={code} onChangeText={v => setCode(v.replace(mfaKind === 'backup' && stage === 'mfa' ? /\s/g : /\D/g, ''))} placeholder="000000"
        keyboardType={mfaKind === 'backup' && stage === 'mfa' ? 'default' : 'number-pad'} autoComplete="one-time-code" textContentType="oneTimeCode"
        autoFocus returnKeyType="done" onSubmitEditing={() => code && !busy && void submitCode()} style={[inputStyle, s.codeInput]} testID="input-auth-code" />
      <ErrorLine text={fieldErr('code')} />
      <Button title={t.verify} onPress={() => void submitCode()} loading={busy} disabled={!code} testID="button-auth-verify" />
      {canResend ? <Button variant="ghost" title={t.resend} onPress={() => void resend()} disabled={busy} testID="button-auth-resend" /> : null}
    </>
  );

  function Heading({ title, sub }: { title: string; sub: string }) {
    return (
      <View style={{ gap: 6, marginBottom: 8 }}>
        <Text accessibilityRole="header" style={[s.title, { color: c.foreground }]}>{title}</Text>
        <Text style={[s.sub, { color: c.mutedForeground }]}>{sub}</Text>
      </View>
    );
  }

  let body: React.ReactNode;
  if (stage === 'task') {
    body = (<>
      <Heading title={t.taskTitle} sub={t.taskSub(taskKey)} />
      <Button title={t.signOut} variant="outline" icon="log-out" onPress={() => { void clerk.signOut().then(() => reset()); }} testID="button-auth-task-signout" />
    </>);
  } else if (stage === 'verify-signup') {
    body = codeBlock(t.verifyTitle, t.verifySub(email.trim()), true);
  } else if (stage === 'signin-code' || stage === 'reset-code') {
    body = codeBlock(stage === 'reset-code' ? t.resetTitle : t.verifyTitle, t.verifySub(email.trim()), true);
  } else if (stage === 'mfa') {
    body = (<>
      {codeBlock(t.mfaTitle, t.mfaSub, mfaKind === 'email')}
      <View style={s.altRow}>
        {mfaKind !== 'totp' && signIn.supportedSecondFactors.some(f => f.strategy === 'totp') ? <Button small variant="outline" title={t.useTotp} onPress={() => { setCode(''); setMfaKind('totp'); }} testID="button-mfa-totp" /> : null}
        {mfaKind !== 'backup' && signIn.supportedSecondFactors.some(f => f.strategy === 'backup_code') ? <Button small variant="outline" title={t.useBackup} onPress={() => { setCode(''); setMfaKind('backup'); }} testID="button-mfa-backup" /> : null}
        {mfaKind !== 'email' && signIn.supportedSecondFactors.some(f => f.strategy === 'email_code') ? <Button small variant="outline" title={t.useEmail} onPress={() => { setCode(''); setMfaKind('email'); void signIn.mfa.sendEmailCode(); }} testID="button-mfa-email" /> : null}
      </View>
    </>);
  } else if (stage === 'reset-request') {
    body = (<>
      <Heading title={t.resetTitle} sub={t.resetSub} />
      <Label>{t.email}</Label>
      <Field value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" textContentType="emailAddress"
        returnKeyType="send" onSubmitEditing={() => email && void requestReset()} style={inputStyle} testID="input-reset-email" />
      <ErrorLine text={fieldErr('identifier')} />
      <Button title={t.sendCode} onPress={() => void requestReset()} loading={busy} disabled={!email} testID="button-reset-send" />
    </>);
  } else if (stage === 'reset-password') {
    body = (<>
      <Heading title={t.newPwTitle} sub={email.trim()} />
      <Label>{t.newPassword}</Label>
      <Field value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" textContentType="newPassword" autoFocus
        returnKeyType="done" onSubmitEditing={() => password && void submitNewPassword()} style={inputStyle} testID="input-reset-password" />
      <ErrorLine text={fieldErr('password')} />
      <Button title={t.save} onPress={() => void submitNewPassword()} loading={busy} disabled={!password} testID="button-reset-save" />
    </>);
  } else if (stage === 'continue') {
    const unsupported = signUp.missingFields.find(f => !['legal_accepted', 'username', 'first_name', 'last_name', 'password'].includes(f));
    const label = (f: string) => f === 'username' ? t.username : f === 'first_name' ? t.firstName : f === 'last_name' ? t.lastName : f === 'password' ? t.password : f;
    body = (<>
      <Heading title={t.continueTitle} sub={t.continueSub} />
      {unsupported ? <ErrorLine text={t.unsupported(unsupported)} /> : null}
      {signUp.missingFields.filter(f => f !== 'legal_accepted').map(f => (
        <View key={f} style={{ gap: 6 }}>
          <Label>{label(f)}</Label>
          <Field value={extra[snakeToCamel(f)] ?? ''} onChangeText={v => setExtra(p => ({ ...p, [snakeToCamel(f)]: v }))} autoCapitalize="none"
            secureTextEntry={f === 'password'} style={inputStyle} testID={`input-continue-${f}`} />
          <ErrorLine text={fieldErr(snakeToCamel(f))} />
        </View>
      ))}
      {signUp.missingFields.includes('legal_accepted') ? (
        <Tap onPress={() => setLegal(v => !v)} accessibilityRole="checkbox" accessibilityState={{ checked: legal }} testID="checkbox-legal" style={s.checkRow}>
          <View style={[s.box, { borderColor: c.primary, backgroundColor: legal ? c.primary : 'transparent' }]}>{legal ? <Feather name="check" size={14} color={c.primaryForeground} /> : null}</View>
          <Text style={[s.sub, { color: c.foreground, flex: 1 }]}>{t.acceptLegal}</Text>
        </Tap>
      ) : null}
      <Button title={t.continue} onPress={() => void submitContinue()} loading={busy} disabled={!!unsupported || (signUp.missingFields.includes('legal_accepted') && !legal)} testID="button-continue-submit" />
    </>);
  } else {
    body = (<>
      <Heading title={mode === 'sign-in' ? t.signInTitle : t.signUpTitle} sub={mode === 'sign-in' ? t.signInSub : t.signUpSub} />
      <Button variant="outline" icon="globe" title={t.google} onPress={() => void sso('google')} loading={ssoBusy === 'google'} disabled={busy} testID="button-sso-google" />
      {Platform.OS === 'ios' ? <Button variant="outline" title={t.apple} onPress={() => void sso('apple')} loading={ssoBusy === 'apple'} disabled={busy} testID="button-sso-apple" /> : null}
      <View style={s.divider}><View style={[s.rule, { backgroundColor: c.border }]} /><Text style={[s.or, { color: c.mutedForeground }]}>{t.or}</Text><View style={[s.rule, { backgroundColor: c.border }]} /></View>
      <Label>{t.email}</Label>
      <Field value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" textContentType={mode === 'sign-in' ? 'username' : 'emailAddress'}
        returnKeyType="next" style={inputStyle} testID="input-auth-email" />
      <ErrorLine text={fieldErr(mode === 'sign-in' ? 'identifier' : 'emailAddress')} />
      <View style={s.pwHead}>
        <Label>{t.password}</Label>
        {mode === 'sign-in' ? <Tap onPress={() => reset('reset-request')} testID="link-forgot-password" haptic={false}><Text style={[s.link, { color: c.primary }]}>{t.forgot}</Text></Tap> : null}
      </View>
      <Field value={password} onChangeText={setPassword} secureTextEntry autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'} textContentType={mode === 'sign-in' ? 'password' : 'newPassword'}
        returnKeyType="go" onSubmitEditing={() => email && password && !busy && void submitStart()} style={inputStyle} testID="input-auth-password" />
      <ErrorLine text={fieldErr('password')} />
      <Button title={mode === 'sign-in' ? t.continue : t.createAccount} onPress={() => void submitStart()} loading={busy && !ssoBusy} disabled={!email || !password || busy} testID="button-auth-submit" />
      <View style={s.switchRow}>
        <Text style={[s.sub, { color: c.mutedForeground }]}>{mode === 'sign-in' ? t.noAccount : t.haveAccount} </Text>
        <Tap onPress={goOther} haptic={false} testID="link-auth-switch"><Text style={[s.link, { color: c.primary }]}>{mode === 'sign-in' ? t.signUp : t.signIn}</Text></Tap>
      </View>
    </>);
  }

  const globalErr = error ?? (mode === 'sign-up' ? upErrors?.global?.[0]?.message : inErrors?.global?.[0]?.message) ?? null;

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <KeyboardAwareScrollViewCompat keyboardShouldPersistTaps="handled" bottomOffset={24}
        contentContainerStyle={{ paddingTop: top + 8, paddingBottom: Platform.OS === 'web' ? 34 + 24 : 40, paddingHorizontal: 22, flexGrow: 1 }}>
        <View style={s.topRow}>
          <IconButton icon={stage === 'start' ? 'x' : 'chevron-left'} label={stage === 'start' ? t.back : t.startOver} onPress={back} testID="button-auth-back" />
        </View>
        <View style={s.brand}>
          <View style={[s.seal, { borderColor: c.border, backgroundColor: c.card, shadowColor: c.shadow }]}>
            <Image source={require('../assets/images/icon.png')} style={s.logo} contentFit="cover" accessibilityLabel={t.eyebrow} />
          </View>
          <Text style={[s.eyebrow, { color: c.primary }]}>{t.eyebrow.toUpperCase()}</Text>
        </View>
        <View style={[s.card, { backgroundColor: c.card, borderColor: c.border, borderRadius: c.radius + 8, shadowColor: c.shadow }]}>
          {body}
          {note ? <Text style={[s.sub, { color: c.primary, textAlign: 'center' }]}>{note}</Text> : null}
          <ErrorLine text={globalErr} />
          {stage !== 'start' && stage !== 'task' ? <Button variant="ghost" title={t.startOver} onPress={back} disabled={busy} testID="button-auth-start-over" /> : null}
          <View nativeID="clerk-captcha" />
        </View>
        <Text style={[s.legal, { color: c.mutedForeground }]}>
          {t.legalA}
          <Text style={{ color: c.primary, textDecorationLine: 'underline' }} onPress={() => router.push('/terms')} accessibilityRole="link">{t.terms}</Text>
          {t.legalB}
          <Text style={{ color: c.primary, textDecorationLine: 'underline' }} onPress={() => router.push('/privacy')} accessibilityRole="link">{t.privacy}</Text>.
        </Text>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const s = StyleSheet.create({
  topRow: { flexDirection: 'row', justifyContent: 'flex-start', marginBottom: 4 },
  brand: { alignItems: 'center', gap: 12, marginTop: 8, marginBottom: 22 },
  seal: { width: 76, height: 76, borderRadius: 20, borderWidth: 1, overflow: 'hidden', shadowOpacity: 1, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
  logo: { width: '100%', height: '100%' },
  eyebrow: { fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 2.2 },
  card: { borderWidth: 1, padding: 20, gap: 10, shadowOpacity: 1, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 2, width: '100%', maxWidth: 460, alignSelf: 'center' },
  title: { fontFamily: fonts.serifSemi, fontSize: 26, lineHeight: 32 },
  sub: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fonts.sansSemi, fontSize: 13, marginTop: 4 },
  link: { fontFamily: fonts.sansSemi, fontSize: 13.5 },
  pwHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  codeInput: { fontSize: 22, letterSpacing: 8, textAlign: 'center', fontFamily: fonts.sansSemi },
  errRow: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },
  err: { fontFamily: fonts.sansMedium, fontSize: 13, flex: 1, lineHeight: 18 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 6 },
  rule: { flex: 1, height: StyleSheet.hairlineWidth },
  or: { fontFamily: fonts.sansMedium, fontSize: 11, letterSpacing: 1.6, textTransform: 'uppercase' },
  switchRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 8, flexWrap: 'wrap' },
  altRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  legal: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 18, maxWidth: 420, alignSelf: 'center' },
});
