// src/components/ControlPanel.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { OperationMode, ThemeColors, WingId, WingState } from '../types/iot.types';
import { DESIGN_TOKENS } from '../theme/palette';
import { AlarmWheelPicker } from './AlarmWheelPicker';

interface ControlPanelProps {
  operationMode: OperationMode;
  autoEnabled: boolean;
  pumpActive: boolean;
  wings: Record<WingId, WingState>;
  colors: ThemeColors;
  onChangeMode: (mode: OperationMode) => void;
  onToggleAutoEnabled: () => void;
  onTogglePump: () => void;
  onActivateValveWithTimer: (
    wingId: WingId,
    hours: number,
    minutes: number,
    seconds: number
  ) => void;
  onResetWingTimer: (wingId: WingId) => void;
  onDeactivateValve: (wingId: WingId) => void;
}

const formatCountdown = (totalSeconds: number): string => {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${hrs.toString().padStart(2, '0')}:${mins
    .toString()
    .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const ControlPanel: React.FC<ControlPanelProps> = ({
  operationMode,
  autoEnabled,
  pumpActive,
  wings,
  colors,
  onChangeMode,
  onToggleAutoEnabled,
  onTogglePump,
  onActivateValveWithTimer,
  onResetWingTimer,
  onDeactivateValve,
}) => {
  const isManual = operationMode === 'MANUAL';

  const [timerModalWing, setTimerModalWing] = useState<WingId | null>(null);
  const [draftHours, setDraftHours] = useState<number>(0);
  const [draftMinutes, setDraftMinutes] = useState<number>(1);
  const [draftSeconds, setDraftSeconds] = useState<number>(0);
  const [zeroTimeError, setZeroTimeError] = useState<boolean>(false);

  const [showPumpWarningModal, setShowPumpWarningModal] = useState<boolean>(false);

  const anyValveActiveWithTimer =
    (wings.left.valveOpen && wings.left.remainingSeconds > 0) ||
    (wings.right.valveOpen && wings.right.remainingSeconds > 0);

  const handlePumpButtonPress = () => {
    if (!anyValveActiveWithTimer) {
      setShowPumpWarningModal(true);
      return;
    }
    onTogglePump();
  };

  const openTimerConfigModal = (wing: WingState) => {
    setDraftHours(wing.timerHours);
    setDraftMinutes(wing.timerMinutes);
    setDraftSeconds(wing.timerSeconds);
    setZeroTimeError(false);
    setTimerModalWing(wing.id);
  };

  const handleValveButtonPress = (wing: WingState) => {
    if (!isManual) return;

    if (wing.valveOpen) {
      onDeactivateValve(wing.id);
    } else {
      openTimerConfigModal(wing);
    }
  };

  const handleResetAndReconfigure = (wing: WingState) => {
    if (!isManual) return;
    onResetWingTimer(wing.id);
    openTimerConfigModal(wing);
  };

  const handleConfirmTimerModal = () => {
    if (!timerModalWing) return;
    const totalSecs = draftHours * 3600 + draftMinutes * 60 + draftSeconds;
    if (totalSecs <= 0) {
      setZeroTimeError(true);
      return;
    }
    onActivateValveWithTimer(timerModalWing, draftHours, draftMinutes, draftSeconds);
    setTimerModalWing(null);
  };

  const renderWingCard = (wing: WingState) => {
    const statusColor = wing.valveOpen ? colors.success : colors.textSecondary;
    const initialTotalSeconds =
      wing.timerHours * 3600 + wing.timerMinutes * 60 + wing.timerSeconds;
    const hasStartedCounting =
      wing.valveOpen && wing.remainingSeconds < initialTotalSeconds;

    return (
      <View
        key={wing.id}
        style={[
          styles.wingCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.wingHeader}>
          <View style={styles.wingTitleRow}>
            <View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderColor: colors.border,
                },
              ]}
            >
              <MaterialCommunityIcons
                name="sprinkler-variant"
                size={20}
                color={wing.valveOpen ? colors.primary : colors.textSecondary}
              />
            </View>
            <View>
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.wingTitle, { color: colors.textPrimary }]}
              >
                {wing.name}
              </Text>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.wingMeta, { color: colors.textSecondary }]}
              >
                Setpoint Auto: {wing.minMoistureThreshold}% – {wing.maxMoistureThreshold}%
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.badge,
              {
                backgroundColor: wing.valveOpen
                  ? `${colors.success}18`
                  : colors.surfaceElevated,
                borderColor: wing.valveOpen ? `${colors.success}50` : colors.border,
              },
            ]}
            accessibilityRole="text"
            accessibilityLabel={`Estado de ${wing.name}: ${
              wing.valveOpen ? 'Válvula activa' : 'Válvula cerrada'
            }`}
          >
            <View style={[styles.dot, { backgroundColor: statusColor }]} />
            <Text
              maxFontSizeMultiplier={1.15}
              style={[styles.badgeText, { color: statusColor }]}
            >
              {wing.valveOpen ? 'ACTIVA' : 'INACTIVA'}
            </Text>
          </View>
        </View>

        {/* Métricas locales estilo editorial */}
        <View style={styles.metricsRow}>
          <View
            style={[
              styles.metricBox,
              { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            ]}
            accessible={true}
            accessibilityLabel={`Humedad del suelo en ${wing.name}: ${wing.soilMoisture.toFixed(
              1
            )} por ciento`}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.metricLabel, { color: colors.textSecondary }]}
            >
              Humedad del Sustrato
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.metricValue, { color: colors.textPrimary }]}
            >
              {wing.soilMoisture.toFixed(1)}
              <Text style={[styles.metricUnit, { color: colors.primary }]}> %</Text>
            </Text>
          </View>

          <View
            style={[
              styles.metricBox,
              { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            ]}
            accessible={true}
            accessibilityLabel={`Temperatura local en ${wing.name}: ${wing.temperature.toFixed(
              1
            )} grados centígrados`}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.metricLabel, { color: colors.textSecondary }]}
            >
              Temperatura Local
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.metricValue, { color: colors.textPrimary }]}
            >
              {wing.temperature.toFixed(1)}
              <Text style={[styles.metricUnit, { color: colors.chartTemp }]}> °C</Text>
            </Text>
          </View>
        </View>

        {/* Estado del Temporizador y Botones Accesibles (48dp+) */}
        <View style={[styles.controlFooter, { borderTopColor: colors.border }]}>
          <View style={styles.footerInfoRow}>
            <Text
              maxFontSizeMultiplier={1.25}
              style={[styles.helperText, { color: colors.textSecondary }]}
            >
              {!isManual
                ? autoEnabled
                  ? 'Riego automático activo — Regulado por histéresis en el ESP32.'
                  : 'Riego automático en espera — Actívalo arriba para habilitar las válvulas.'
                : !wing.valveOpen
                ? 'Configura un temporizador para habilitar el riego en esta ala.'
                : pumpActive
                ? 'Riego activo — El temporizador está descontando.'
                : hasStartedCounting
                ? 'Temporizador en pausa — Enciende la bomba para reanudar.'
                : 'Tiempo preparado — Enciende la bomba para iniciar el conteo.'}
            </Text>

            {isManual && wing.valveOpen && (
              <View
                style={[
                  styles.countdownBadge,
                  {
                    backgroundColor: pumpActive
                      ? `${colors.success}15`
                      : `${colors.warning}15`,
                    borderColor: pumpActive ? colors.success : colors.warning,
                  },
                ]}
                accessible={true}
                accessibilityLabel={`Tiempo restante: ${formatCountdown(
                  wing.remainingSeconds
                )}`}
              >
                <MaterialCommunityIcons
                  name={pumpActive ? 'timer-sand' : 'pause-circle-outline'}
                  size={15}
                  color={pumpActive ? colors.success : colors.warning}
                />
                <Text
                  maxFontSizeMultiplier={1.15}
                  style={[
                    styles.countdownText,
                    { color: pumpActive ? colors.success : colors.warning },
                  ]}
                >
                  {formatCountdown(wing.remainingSeconds)}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.valveButtonsRow}>
            <TouchableOpacity
              style={[
                styles.valveActionBtn,
                {
                  flex: 1,
                  backgroundColor: !isManual
                    ? colors.surfaceElevated
                    : wing.valveOpen
                    ? colors.danger
                    : colors.primary,
                  borderColor: !isManual ? colors.border : 'transparent',
                  borderWidth: !isManual ? 1 : 0,
                  opacity: !isManual ? 0.6 : 1,
                },
              ]}
              disabled={!isManual}
              onPress={() => handleValveButtonPress(wing)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityState={{ disabled: !isManual }}
              accessibilityLabel={
                !isManual
                  ? `${wing.name} en modo automático`
                  : wing.valveOpen
                  ? `Apagar electroválvula de ${wing.name}`
                  : `Configurar y encender electroválvula de ${wing.name}`
              }
            >
              <MaterialCommunityIcons
                name={wing.valveOpen ? 'valve-closed' : 'valve-open'}
                size={18}
                color={!isManual ? colors.textSecondary : '#FFFFFF'}
              />
              <Text
                maxFontSizeMultiplier={1.2}
                style={[
                  styles.valveActionBtnText,
                  { color: !isManual ? colors.textSecondary : '#FFFFFF' },
                ]}
              >
                {!isManual
                  ? autoEnabled
                    ? 'Gestionado en Automático'
                    : 'Automático en Espera'
                  : wing.valveOpen
                  ? 'Apagar Válvula'
                  : 'Encender Electroválvula'}
              </Text>
            </TouchableOpacity>

            {isManual && wing.valveOpen && (
              <TouchableOpacity
                style={[
                  styles.resetTimerBtn,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => handleResetAndReconfigure(wing)}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel={`Reiniciar y volver a configurar el tiempo de ${wing.name}`}
              >
                <MaterialCommunityIcons
                  name="restart"
                  size={18}
                  color={colors.textPrimary}
                />
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.resetTimerBtnText, { color: colors.textPrimary }]}
                >
                  Reiniciar
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Selector Global de Modo: Automático vs Manual */}
      <View
        style={[
          styles.modeCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.modeHeader}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            ]}
          >
            <MaterialCommunityIcons
              name="tune-variant"
              size={20}
              color={colors.primary}
            />
          </View>
          <View style={styles.modeTextContainer}>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.modeTitle, { color: colors.textPrimary }]}
            >
              Régimen de Operación
            </Text>
            <Text
              maxFontSizeMultiplier={1.25}
              style={[styles.modeSubtitle, { color: colors.textSecondary }]}
            >
              {operationMode === 'AUTO'
                ? 'Activa o desactiva el riego automático desde el botón inferior.'
                : 'Control directo por temporizador para cada electroválvula y bomba.'}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.segmentedControl,
            { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
          ]}
          accessibilityRole="radiogroup"
        >
          <TouchableOpacity
            style={[
              styles.segmentButton,
              operationMode === 'AUTO' && {
                backgroundColor: colors.primary,
              },
            ]}
            onPress={() => onChangeMode('AUTO')}
            activeOpacity={0.75}
            accessibilityRole="radio"
            accessibilityState={{ checked: operationMode === 'AUTO' }}
            accessibilityLabel="Modo Automático"
          >
            <MaterialCommunityIcons
              name="sprout-outline"
              size={17}
              color={operationMode === 'AUTO' ? '#FFFFFF' : colors.textSecondary}
            />
            <Text
              maxFontSizeMultiplier={1.2}
              style={[
                styles.segmentText,
                { color: operationMode === 'AUTO' ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              Automático
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.segmentButton,
              operationMode === 'MANUAL' && {
                backgroundColor: colors.primary,
              },
            ]}
            onPress={() => onChangeMode('MANUAL')}
            activeOpacity={0.75}
            accessibilityRole="radio"
            accessibilityState={{ checked: operationMode === 'MANUAL' }}
            accessibilityLabel="Modo Manual"
          >
            <MaterialCommunityIcons
              name="hand-back-right-outline"
              size={17}
              color={operationMode === 'MANUAL' ? '#FFFFFF' : colors.textSecondary}
            />
            <Text
              maxFontSizeMultiplier={1.2}
              style={[
                styles.segmentText,
                { color: operationMode === 'MANUAL' ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              Manual
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Control de Activación de Riego Automático (Exclusivo en Modo Automático) */}
      {!isManual && (
        <View
          style={[
            styles.pumpCard,
            {
              backgroundColor: colors.surface,
              borderColor: autoEnabled ? colors.success : colors.border,
            },
          ]}
        >
          <View style={styles.pumpInfoRow}>
            <View
              style={[
                styles.iconCircleLarge,
                {
                  backgroundColor: autoEnabled
                    ? `${colors.success}18`
                    : colors.surfaceElevated,
                  borderColor: autoEnabled ? `${colors.success}50` : colors.border,
                },
              ]}
            >
              <MaterialCommunityIcons
                name="sprout"
                size={24}
                color={autoEnabled ? colors.success : colors.primary}
              />
            </View>
            <View style={styles.pumpTextContainer}>
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.pumpTitle, { color: colors.textPrimary }]}
              >
                Riego Automático
              </Text>
              <Text
                maxFontSizeMultiplier={1.25}
                style={[styles.pumpSubtitle, { color: colors.textSecondary }]}
              >
                {autoEnabled
                  ? 'Activo — El ESP32 controla válvulas y bomba según humedad.'
                  : 'Desactivado — Presiona el botón para habilitar el riego automático.'}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.pumpActionBtn,
              {
                backgroundColor: autoEnabled ? colors.danger : colors.primary,
              },
            ]}
            onPress={onToggleAutoEnabled}
            activeOpacity={0.78}
            accessibilityRole="button"
            accessibilityLabel={
              autoEnabled
                ? 'Desactivar riego automático'
                : 'Activar riego automático'
            }
          >
            <MaterialCommunityIcons
              name={autoEnabled ? 'stop-circle-outline' : 'power'}
              size={19}
              color="#FFFFFF"
            />
            <Text maxFontSizeMultiplier={1.2} style={styles.pumpActionText}>
              {autoEnabled
                ? 'Desactivar Riego Automático'
                : 'Activar Riego Automático'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Bomba Principal (Exclusivo en Modo Manual) */}
      {isManual && (
        <View
          style={[
            styles.pumpCard,
            {
              backgroundColor: colors.surface,
              borderColor: pumpActive ? colors.success : colors.border,
            },
          ]}
        >
          <View style={styles.pumpInfoRow}>
            <View
              style={[
                styles.iconCircleLarge,
                {
                  backgroundColor: pumpActive
                    ? `${colors.success}18`
                    : colors.surfaceElevated,
                  borderColor: pumpActive ? `${colors.success}50` : colors.border,
                },
              ]}
            >
              <MaterialCommunityIcons
                name="water-pump"
                size={24}
                color={pumpActive ? colors.success : colors.primary}
              />
            </View>
            <View style={styles.pumpTextContainer}>
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.pumpTitle, { color: colors.textPrimary }]}
              >
                Bomba Principal de Riego
              </Text>
              <Text
                maxFontSizeMultiplier={1.25}
                style={[styles.pumpSubtitle, { color: colors.textSecondary }]}
              >
                {pumpActive
                  ? 'Impulsando caudal — Los temporizadores están en marcha.'
                  : anyValveActiveWithTimer
                  ? 'Bomba en pausa — Presiona para iniciar o reanudar el conteo.'
                  : 'Configura al menos una electroválvula antes de activar el caudal.'}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.pumpActionBtn,
              {
                backgroundColor: pumpActive ? colors.danger : colors.primary,
              },
            ]}
            onPress={handlePumpButtonPress}
            activeOpacity={0.78}
            accessibilityRole="button"
            accessibilityLabel={
              pumpActive
                ? 'Apagar bomba y pausar contadores'
                : 'Encender bomba e iniciar contadores'
            }
          >
            <MaterialCommunityIcons
              name={pumpActive ? 'pause-circle-outline' : 'power'}
              size={19}
              color="#FFFFFF"
            />
            <Text maxFontSizeMultiplier={1.2} style={styles.pumpActionText}>
              {pumpActive
                ? 'Apagar Bomba (Pausar Contadores)'
                : 'Encender Bomba'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Tarjetas por Ala */}
      {renderWingCard(wings.left)}
      {renderWingCard(wings.right)}

      {/* MODAL 1: Configurar Tiempo con Scroll (Horas, Minutos, Segundos) */}
      <Modal
        visible={timerModalWing !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setTimerModalWing(null)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.timerModalBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            accessible={true}
            accessibilityViewIsModal={true}
          >
            <View style={styles.modalHeader}>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.modalEyebrow, { color: colors.primary }]}
              >
                TEMPORIZADOR DE RIEGO
              </Text>
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.modalTitle, { color: colors.textPrimary }]}
              >
                {timerModalWing ? wings[timerModalWing].name : ''}
              </Text>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.modalDescription, { color: colors.textSecondary }]}
              >
                El conteo comenzará únicamente cuando enciendas la bomba principal.
              </Text>
            </View>

            <AlarmWheelPicker
              hours={draftHours}
              minutes={draftMinutes}
              seconds={draftSeconds}
              colors={colors}
              onChange={(h, m, s) => {
                setDraftHours(h);
                setDraftMinutes(m);
                setDraftSeconds(s);
                if (h * 3600 + m * 60 + s > 0) setZeroTimeError(false);
              }}
            />

            {zeroTimeError && (
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.errorText, { color: colors.danger }]}
                accessibilityLiveRegion="polite"
              >
                Selecciona una duración mayor a 00:00:00
              </Text>
            )}

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={[
                  styles.modalBtn,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                    borderWidth: 1,
                  },
                ]}
                onPress={() => setTimerModalWing(null)}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel="Cancelar configuración de tiempo"
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.modalBtnText, { color: colors.textPrimary }]}
                >
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
                onPress={handleConfirmTimerModal}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel="Confirmar tiempo seleccionado"
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.modalBtnText, { color: '#FFFFFF' }]}
                >
                  Listo
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL 2: Ventana emergente pequeña cuando no hay válvulas configuradas */}
      <Modal
        visible={showPumpWarningModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPumpWarningModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.warningModalBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            accessible={true}
            accessibilityViewIsModal={true}
            accessibilityRole="alert"
          >
            <View
              style={[
                styles.warningIconCircle,
                { backgroundColor: `${colors.primary}18` },
              ]}
            >
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={28}
                color={colors.primary}
              />
            </View>

            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.warningModalMessage, { color: colors.textPrimary }]}
            >
              debes de configurar al menos una electro válvula
            </Text>

            <TouchableOpacity
              style={[styles.warningModalBtn, { backgroundColor: colors.primary }]}
              onPress={() => setShowPumpWarningModal(false)}
              activeOpacity={0.78}
              accessibilityRole="button"
              accessibilityLabel="Entendido, cerrar aviso"
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.warningModalBtnText}>
                Entendido
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: DESIGN_TOKENS.spacing.md,
  },
  modeCard: {
    borderRadius: DESIGN_TOKENS.radius.lg,
    padding: DESIGN_TOKENS.spacing.lg,
    borderWidth: 1,
  },
  modeHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: DESIGN_TOKENS.spacing.md,
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: DESIGN_TOKENS.radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleLarge: {
    width: 48,
    height: 48,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTextContainer: {
    flex: 1,
  },
  modeTitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 22,
  },
  modeSubtitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 3,
  },
  segmentedControl: {
    flexDirection: 'row',
    borderRadius: DESIGN_TOKENS.radius.md,
    padding: 4,
    borderWidth: 1,
  },
  segmentButton: {
    flex: 1,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: DESIGN_TOKENS.radius.sm,
    gap: 8,
  },
  segmentText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 14,
    fontWeight: '600',
  },
  pumpCard: {
    borderRadius: DESIGN_TOKENS.radius.lg,
    padding: DESIGN_TOKENS.spacing.lg,
    borderWidth: 1,
    gap: DESIGN_TOKENS.spacing.md,
  },
  pumpInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  pumpTextContainer: {
    flex: 1,
  },
  pumpTitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 22,
  },
  pumpSubtitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 3,
  },
  pumpActionBtn: {
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: DESIGN_TOKENS.radius.md,
    gap: 8,
  },
  pumpActionText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  wingCard: {
    borderRadius: DESIGN_TOKENS.radius.lg,
    padding: DESIGN_TOKENS.spacing.lg,
    borderWidth: 1,
  },
  wingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: DESIGN_TOKENS.spacing.md,
  },
  wingTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  wingTitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 22,
  },
  wingMeta: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: DESIGN_TOKENS.radius.pill,
    borderWidth: 1,
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  badgeText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: DESIGN_TOKENS.spacing.md,
  },
  metricBox: {
    flex: 1,
    padding: 14,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
  },
  metricLabel: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  metricValue: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 24,
    fontWeight: '700',
    marginTop: 6,
  },
  metricUnit: {
    fontSize: 16,
    fontWeight: '600',
  },
  controlFooter: {
    paddingTop: DESIGN_TOKENS.spacing.md,
    borderTopWidth: 1,
    gap: 14,
  },
  footerInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  helperText: {
    flex: 1,
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    lineHeight: 18,
  },
  countdownBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: DESIGN_TOKENS.radius.sm,
    borderWidth: 1,
    gap: 5,
  },
  countdownText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    fontWeight: '700',
  },
  valveButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  valveActionBtn: {
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: DESIGN_TOKENS.radius.md,
    gap: 8,
  },
  valveActionBtnText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 14,
    fontWeight: '600',
  },
  resetTimerBtn: {
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    gap: 6,
  },
  resetTimerBtnText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 18, 17, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  timerModalBox: {
    width: '100%',
    maxWidth: 380,
    borderRadius: DESIGN_TOKENS.radius.lg,
    padding: DESIGN_TOKENS.spacing.lg,
    borderWidth: 1,
    gap: 16,
  },
  modalHeader: {
    alignItems: 'center',
    gap: 4,
  },
  modalEyebrow: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  modalTitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 20,
    fontWeight: '700',
  },
  modalDescription: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 2,
  },
  errorText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  modalBtn: {
    flex: 1,
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    paddingVertical: 12,
    borderRadius: DESIGN_TOKENS.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 14,
    fontWeight: '600',
  },
  warningModalBox: {
    width: '100%',
    maxWidth: 330,
    borderRadius: DESIGN_TOKENS.radius.lg,
    padding: DESIGN_TOKENS.spacing.lg,
    borderWidth: 1,
    alignItems: 'center',
    gap: 14,
  },
  warningIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warningModalMessage: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 22,
  },
  warningModalBtn: {
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: DESIGN_TOKENS.radius.md,
  },
  warningModalBtnText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});