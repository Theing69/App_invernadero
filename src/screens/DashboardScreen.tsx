// src/screens/DashboardScreen.tsx
import React from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { useGreenhouseStore } from '../store/useGreenhouseStore';
import { PALETTES, DESIGN_TOKENS } from '../theme/palette';
import { TelemetryChart } from '../components/TelemetryChart';
import { ControlPanel } from '../components/ControlPanel';
import { useMqttGreenhouse } from '../hooks/useMqttGreenhouse';

export const DashboardScreen: React.FC = () => {
 const {
    theme,
    isConnected,
    operationMode,
    autoEnabled,
    pumpActive,
    ambientTemp,
    wings,
    history,
    toggleTheme,
    setOperationMode,
    toggleAutoEnabled,
    togglePump,
    activateValveWithTimer,
    resetWingTimer,
    deactivateValve,
  } = useGreenhouseStore();

  const navigation = useNavigation();

  // Conexión MQTT en tiempo real con el ESP32-S3
  useMqttGreenhouse();

  const colors = PALETTES[theme];

  const avgSoilMoisture =
    (wings.left.soilMoisture + wings.right.soilMoisture) / 2;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      nestedScrollEnabled={true}
    >
      {/* Encabezado Estilo Editorial */}
      <View style={styles.header}>
        <View style={styles.headerLeftGroup}>
          <TouchableOpacity
            hitSlop={DESIGN_TOKENS.touchTarget.hitSlop}
            style={[
              styles.themeToggleBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Abrir menú principal y perfil de usuario"
          >
            <MaterialCommunityIcons name="menu" size={22} color={colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.headerTitleContainer}>
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.eyebrow, { color: colors.primary }]}
            >
              MONITOREO AGRÍCOLA IOT
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.appTitle, { color: colors.textPrimary }]}
              accessibilityRole="header"
            >
              Invernadero ITSN
            </Text>
            <View
              style={styles.connectionRow}
              accessible={true}
              accessibilityLabel={
                isConnected
                  ? 'Estado del sistema: ESP32 en línea y MQTT activo'
                  : 'Estado del sistema: Sin conexión'
              }
            >
              <View
                style={[
                  styles.statusIndicator,
                  { backgroundColor: isConnected ? colors.success : colors.danger },
                ]}
              />
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.subtitle, { color: colors.textSecondary }]}
              >
                {isConnected ? 'ESP32 Online · Telemetría MQTT' : 'Sin conexión'}
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          hitSlop={DESIGN_TOKENS.touchTarget.hitSlop}
          style={[
            styles.themeToggleBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={toggleTheme}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={
            theme === 'dark' ? 'Cambiar a modo claro cálido' : 'Cambiar a modo oscuro cálido'
          }
          accessibilityHint="Alterna la paleta de colores de la interfaz"
        >
          <MaterialCommunityIcons
            name={theme === 'dark' ? 'weather-sunny' : 'weather-night'}
            size={22}
            color={colors.primary}
          />
        </TouchableOpacity>
      </View>

      {/* Resumen Rápido de KPIs Globales */}
      <View style={styles.kpiRow}>
        <View
          style={[
            styles.kpiCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          accessible={true}
          accessibilityLabel={`Temperatura ambiental: ${ambientTemp.toFixed(
            1
          )} grados centígrados`}
        >
          <View style={styles.kpiTopRow}>
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.kpiLabel, { color: colors.textSecondary }]}
            >
              Temp. Ambiental
            </Text>
            <MaterialCommunityIcons
              name="thermometer-lines"
              size={18}
              color={colors.chartTemp}
            />
          </View>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[styles.kpiValue, { color: colors.textPrimary }]}
          >
            {ambientTemp.toFixed(1)}
            <Text style={[styles.kpiUnit, { color: colors.textSecondary }]}> °C</Text>
          </Text>
        </View>

        <View
          style={[
            styles.kpiCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          accessible={true}
          accessibilityLabel={`Humedad promedio del sustrato: ${avgSoilMoisture.toFixed(
            1
          )} por ciento`}
        >
          <View style={styles.kpiTopRow}>
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.kpiLabel, { color: colors.textSecondary }]}
            >
              Humedad Promedio
            </Text>
            <MaterialCommunityIcons
              name="water-outline"
              size={18}
              color={colors.primary}
            />
          </View>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[styles.kpiValue, { color: colors.textPrimary }]}
          >
            {avgSoilMoisture.toFixed(1)}
            <Text style={[styles.kpiUnit, { color: colors.textSecondary }]}> %</Text>
          </Text>
        </View>
      </View>

      {/* Gráfica Única con Tab Index */}
      <TelemetryChart history={history} colors={colors} />

      {/* Panel de Control con Modales de Temporizador, Pausa y Reinicio */}
      <ControlPanel
        operationMode={operationMode}
        autoEnabled={autoEnabled}
        pumpActive={pumpActive}
        wings={wings}
        colors={colors}
        onChangeMode={setOperationMode}
        onToggleAutoEnabled={toggleAutoEnabled}
        onTogglePump={togglePump}
        onActivateValveWithTimer={activateValveWithTimer}
        onResetWingTimer={resetWingTimer}
        onDeactivateValve={deactivateValve}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 48,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  headerTitleContainer: {
    flex: 1,
    paddingRight: 12,
  },
  eyebrow: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.0,
    marginBottom: 4,
  },
  appTitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.3,
    lineHeight: 32,
  },
  connectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 7,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  subtitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 18,
  },
  themeToggleBtn: {
    width: DESIGN_TOKENS.touchTarget.minWidth,
    height: DESIGN_TOKENS.touchTarget.minHeight,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: DESIGN_TOKENS.spacing.md,
  },
  kpiCard: {
    flex: 1,
    padding: 16,
    borderRadius: DESIGN_TOKENS.radius.lg,
    borderWidth: 1,
  },
  kpiTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kpiLabel: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  kpiValue: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 26,
    fontWeight: '700',
    marginTop: 8,
  },
  kpiUnit: {
    fontSize: 16,
    fontWeight: '500',
  },
});