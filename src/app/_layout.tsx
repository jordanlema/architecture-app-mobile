import { queryClient } from "@/lib/query/query-client";
import { useSessionStore } from "@/lib/session";
import { initializeQueryFocus } from "@/lib/query/focus";
import { initializeQueryNetwork } from "@/lib/query/online";
import { useThemeColors, useThemeStore } from "@/lib/theme";
import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import Toast from 'react-native-toast-message';

initializeQueryNetwork();
initializeQueryFocus();

export default function RootLayout() {
  const session = useSessionStore((s) => s.session);
  const isHydrated = useSessionStore((s) => s.isHydrated);
  const hydrate = useSessionStore((s) => s.hydrate);
  const hydrateTheme = useThemeStore((s) => s.hydrate);
  const isThemeHydrated = useThemeStore((s) => s.isHydrated);
  const themeMode = useThemeStore((s) => s.mode);
  const colors = useThemeColors();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    hydrateTheme();
  }, [hydrateTheme]);

  if (!isHydrated || !isThemeHydrated) return null;

  const isLoggedIn = session !== null;
  const statusBarStyle = themeMode === 'light' ? 'dark' : 'light';

  return (
    <>
      <QueryClientProvider client={queryClient}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Protected guard={!isLoggedIn}>
            <Stack.Screen name="(auth)"/>
          </Stack.Protected>
          <Stack.Protected guard={isLoggedIn}>
            <Stack.Screen name="(app)"/>
          </Stack.Protected>
        </Stack>
      </QueryClientProvider>
      <Toast />
      <StatusBar style={statusBarStyle} />
    </>
  );
}
