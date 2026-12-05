import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { useAuthStore } from './src/store/useAuthStore';
import { useGreenhouseStore } from './src/store/useGreenhouseStore';
import { PALETTES } from './src/theme/palette';
import { LoginScreen } from './src/screens/LoginScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { MapScreen } from './src/screens/MapScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { CustomDrawerContent } from './src/components/CustomDrawerContent';
import { DrawerParamList } from './src/types/navigation.types';

const Drawer = createDrawerNavigator<DrawerParamList>();

export default function App() {
  const { theme } = useGreenhouseStore();
  const { session, isInitialized, initializeAuth } = useAuthStore();
  const colors = PALETTES[theme];

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  if (!isInitialized) {
    return (
      <SafeAreaProvider>
        <View style={[styles.centered, { backgroundColor: colors.background }]}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaProvider>
    );
  }

  // Guardia de ruta: sin sesión activa redirige siempre al Login fuera del Drawer
  if (!session) {
    return (
      <SafeAreaProvider>
        <LoginScreen />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Drawer.Navigator
          initialRouteName="Dashboard"
          drawerContent={(props) => <CustomDrawerContent {...props} />}
          screenOptions={{
            headerShown: false,
            drawerType: 'front',
            overlayColor: 'rgba(18, 18, 17, 0.55)',
            drawerStyle: {
              width: '82%',
              maxWidth: 330,
              backgroundColor: colors.surface,
            },
            sceneStyle: {
              backgroundColor: colors.background,
            },
          }}
        >
          <Drawer.Screen name="Dashboard" component={DashboardScreen} />
          <Drawer.Screen name="Map" component={MapScreen} />
          <Drawer.Screen name="Settings" component={SettingsScreen} />
        </Drawer.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
