import "react-native-gesture-handler";
import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { DarkTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { MD3DarkTheme, PaperProvider } from "react-native-paper";

SplashScreen.preventAutoHideAsync();

const appTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: "#E5B95C",          // Your warm gold FAB accent
    onPrimary: "#1A1405",
    primaryContainer: "#3D3012",
    onPrimaryContainer: "#FDE8B5",
    background: "#0F1012",
    surface: "#16171B",
    surfaceVariant: "#202228",
  },
};

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PaperProvider theme={MD3DarkTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
      </PaperProvider>
    </GestureHandlerRootView>
  );
}