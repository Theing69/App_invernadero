// App.tsx
import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuthStore } from './src/store/useAuthStore';
import { useGreenhouseStore } from './src/store/useGreenhouseStore';
import { PALETTES } from './src/theme/palette';
import { LoginScreen } from './src/screens/LoginScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { HamburgerMenu } from './src/components/HamburgerMenu';

export default function App() {
  const { theme } = useGreenhouseStore();
  const { session, isInitialized, activeScreen, initializeAuth } = useAuthStore();
  const colors = PALETTES[theme];

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  if (!isInitialized) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Guardia de ruta: sin sesión activa redirige siempre al Login
  if (!session) {
    return <LoginScreen />;
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {activeScreen === 'DASHBOARD' ? <DashboardScreen /> : <SettingsScreen />}
      <HamburgerMenu />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});