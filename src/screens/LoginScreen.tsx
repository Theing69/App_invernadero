// src/screens/LoginScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuthStore } from '../store/useAuthStore';
import { useGreenhouseStore } from '../store/useGreenhouseStore';
import { PALETTES, DESIGN_TOKENS } from '../theme/palette';

export const LoginScreen: React.FC = () => {
  const { theme, toggleTheme } = useGreenhouseStore();
  const { signInWithPassword, isLoadingAuth, authError, clearAuthError } = useAuthStore();

  const colors = PALETTES[theme];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localValidationError, setLocalValidationError] = useState<string | null>(null);

  const handleLogin = async () => {
    clearAuthError();
    setLocalValidationError(null);

    if (!email.trim() || !password) {
      setLocalValidationError('Por favor ingresa tu correo institucional y contraseña.');
      return;
    }

    await signInWithPassword(email, password);
  };

  const displayedError = localValidationError || authError;

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Barra superior minimalista con selector de tema */}
        <View style={styles.topBar}>
          <TouchableOpacity
            hitSlop={DESIGN_TOKENS.touchTarget.hitSlop}
            style={[
              styles.themeBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            onPress={toggleTheme}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={
              theme === 'dark' ? 'Cambiar a modo claro cálido' : 'Cambiar a modo oscuro cálido'
            }
          >
            <MaterialCommunityIcons
              name={theme === 'dark' ? 'weather-sunny' : 'weather-night'}
              size={22}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>

        {/* Tarjeta Central Estilo Claude */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {/* Identidad del Proyecto */}
          <View style={styles.brandHeader}>
            <View
              style={[
                styles.logoBadge,
                { backgroundColor: `${colors.primary}18`, borderColor: `${colors.primary}45` },
              ]}
            >
              <MaterialCommunityIcons name="sprout" size={28} color={colors.primary} />
            </View>
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.eyebrow, { color: colors.primary }]}
            >
              SISTEMA DE MONITOREO Y CONTROL IOT
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.title, { color: colors.textPrimary }]}
              accessibilityRole="header"
            >
              Invernadero ITSN
            </Text>
            <Text
              maxFontSizeMultiplier={1.25}
              style={[styles.subtitle, { color: colors.textSecondary }]}
            >
              Ingresa con tus credenciales asignadas por el Administrador del sistema.
            </Text>
          </View>

          {/* Alerta de Error de Autenticación */}
          {displayedError && (
            <View
              style={[
                styles.errorBanner,
                { backgroundColor: `${colors.danger}15`, borderColor: colors.danger },
              ]}
              accessible={true}
              accessibilityRole="alert"
              accessibilityLiveRegion="assertive"
            >
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={20}
                color={colors.danger}
              />
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.errorBannerText, { color: colors.danger }]}
              >
                {displayedError}
              </Text>
            </View>
          )}

          {/* Campo: Correo Electrónico */}
          <View style={styles.fieldGroup}>
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.label, { color: colors.textPrimary }]}
            >
              Correo electrónico
            </Text>
            <View
              style={[
                styles.inputWrapper,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
            >
              <MaterialCommunityIcons
                name="email-outline"
                size={20}
                color={colors.textSecondary}
              />
              <TextInput
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (displayedError) {
                    clearAuthError();
                    setLocalValidationError(null);
                  }
                }}
                placeholder="operador@itsn.edu.mx"
                placeholderTextColor={colors.textSecondary}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isLoadingAuth}
                style={[styles.input, { color: colors.textPrimary }]}
                accessibilityLabel="Campo de correo electrónico"
                accessibilityHint="Ingresa tu dirección de correo registrada"
              />
            </View>
          </View>

          {/* Campo: Contraseña con botón accesible 48x48dp para mostrar/ocultar */}
          <View style={styles.fieldGroup}>
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.label, { color: colors.textPrimary }]}
            >
              Contraseña
            </Text>
            <View
              style={[
                styles.inputWrapper,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
            >
              <MaterialCommunityIcons
                name="lock-outline"
                size={20}
                color={colors.textSecondary}
              />
              <TextInput
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (displayedError) {
                    clearAuthError();
                    setLocalValidationError(null);
                  }
                }}
                placeholder="••••••••"
                placeholderTextColor={colors.textSecondary}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                editable={!isLoadingAuth}
                onSubmitEditing={handleLogin}
                style={[styles.input, { color: colors.textPrimary }]}
                accessibilityLabel="Campo de contraseña"
              />
              <TouchableOpacity
                hitSlop={DESIGN_TOKENS.touchTarget.hitSlop}
                style={styles.eyeButton}
                onPress={() => setShowPassword((prev) => !prev)}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                }
              >
                <MaterialCommunityIcons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={21}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Botón Principal de Inicio de Sesión */}
          <TouchableOpacity
            style={[
              styles.submitBtn,
              {
                backgroundColor: colors.primary,
                opacity: isLoadingAuth ? 0.7 : 1,
              },
            ]}
            disabled={isLoadingAuth}
            onPress={handleLogin}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityState={{ busy: isLoadingAuth, disabled: isLoadingAuth }}
            accessibilityLabel="Iniciar sesión en Invernadero ITSN"
          >
            {isLoadingAuth ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <MaterialCommunityIcons name="login" size={19} color="#FFFFFF" />
                <Text maxFontSizeMultiplier={1.2} style={styles.submitBtnText}>
                  Iniciar Sesión
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* Nota de Acceso Restringido */}
          <View
            style={[
              styles.securityFooter,
              { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            ]}
          >
            <MaterialCommunityIcons
              name="shield-lock-outline"
              size={18}
              color={colors.textSecondary}
            />
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.securityFooterText, { color: colors.textSecondary }]}
            >
              Acceso privado sin registro público. Si requieres una cuenta, solicítala al
              Administrador del invernadero.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  topBar: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'flex-end',
    marginBottom: 14,
  },
  themeBtn: {
    width: DESIGN_TOKENS.touchTarget.minWidth,
    height: DESIGN_TOKENS.touchTarget.minHeight,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: DESIGN_TOKENS.radius.lg,
    borderWidth: 1,
    padding: 26,
    gap: 18,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: 4,
  },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  eyebrow: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.0,
    marginBottom: 4,
    textAlign: 'center',
  },
  title: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 32,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 6,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    gap: 10,
  },
  errorBannerText: {
    flex: 1,
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    fontWeight: '600',
  },
  inputWrapper: {
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    paddingHorizontal: 14,
    gap: 10,
  },
  input: {
    flex: 1,
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 15,
    paddingVertical: 12,
  },
  eyeButton: {
    minWidth: DESIGN_TOKENS.touchTarget.minWidth,
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -8,
  },
  submitBtn: {
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: DESIGN_TOKENS.radius.md,
    paddingVertical: 14,
    marginTop: 4,
    gap: 8,
  },
  submitBtnText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  securityFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    gap: 10,
    marginTop: 4,
  },
  securityFooterText: {
    flex: 1,
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 12,
    lineHeight: 17,
  },
});