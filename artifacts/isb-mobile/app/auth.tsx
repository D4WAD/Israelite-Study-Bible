import { Redirect } from "expo-router";
// Retired callback kept as a safe landing for old links. Clerk owns sign-in;
// no legacy handoff code is accepted, displayed, persisted or forwarded.
export default function AuthCallbackRoute() { return <Redirect href="/(tabs)" />; }
