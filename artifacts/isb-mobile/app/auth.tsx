import { Redirect } from "expo-router";
// AuthProvider validates/consumes the one-use PKCE handoff. Do not display,
// persist or forward its code/state to any screen or third-party URL.
export default function AuthCallbackRoute() { return <Redirect href="/(tabs)" />; }
