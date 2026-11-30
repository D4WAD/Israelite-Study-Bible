import { Alert, Platform, type AlertButton } from 'react-native';

/**
 * React Native Web's Alert.alert is a no-op, so confirmations would silently fail in the web preview.
 * Install a browser-backed implementation once at startup; native keeps the platform Alert.
 */
let installed = false;
export function installWebAlert() {
  if (installed || Platform.OS !== 'web' || typeof window === 'undefined') return;
  installed = true;
  Alert.alert = (title: string, message?: string, buttons?: AlertButton[]) => {
    const text = [title, message].filter(Boolean).join('\n\n');
    const list = buttons ?? [];
    if (list.length <= 1) { window.alert(text); list[0]?.onPress?.(); return; }
    const cancel = list.find(b => b.style === 'cancel');
    const actions = list.filter(b => b !== cancel);
    if (actions.length === 1) {
      if (window.confirm(text)) actions[0].onPress?.(); else cancel?.onPress?.();
      return;
    }
    // Multiple choices: ask in order until one is accepted.
    for (const b of actions) {
      if (window.confirm(`${text}\n\n${b.text ?? 'OK'}?`)) { b.onPress?.(); return; }
    }
    cancel?.onPress?.();
  };
}
