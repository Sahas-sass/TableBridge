import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaInsetsContext, SafeAreaProvider } from 'react-native-safe-area-context';

import { OfflineBanner } from '@/components/OfflineBanner';
import { DemoStage, inDemoPhone, useDemoStage } from '@/demo/DemoStage';
import { colors, fontFamily, stackOptions } from '@/theme';

const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.bg, card: colors.bg, border: colors.bg } };

const FIGTREE = [
  {
    fontFamily,
    fontDefinitions: [
      { path: Figtree_400Regular, weight: 400, style: 'normal' as const },
      { path: Figtree_600SemiBold, weight: 600, style: 'normal' as const },
      { path: Figtree_700Bold, weight: 700, style: 'normal' as const },
    ],
  },
];

// The demo phones have no real status bar, so leave the space one would take.
const PHONE_INSETS = { top: 28, bottom: 4, left: 0, right: 0 };

export default function RootLayout() {
  useFonts(FIGTREE); // text shows in the system font until this is ready
  const stage = useDemoStage();
  if (stage) return <DemoStage />;

  const app = (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="dark" />
      <ThemeProvider value={theme}>
        <Stack screenOptions={{ ...stackOptions, headerShown: false }} />
      </ThemeProvider>
      <OfflineBanner />
    </View>
  );
  return (
    <SafeAreaProvider>
      {inDemoPhone ? <SafeAreaInsetsContext.Provider value={PHONE_INSETS}>{app}</SafeAreaInsetsContext.Provider> : app}
    </SafeAreaProvider>
  );
}
