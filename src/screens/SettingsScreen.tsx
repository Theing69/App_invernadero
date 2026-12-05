// src/screens/SettingsScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { useAuthStore } from '../store/useAuthStore';
import { useGreenhouseStore } from '../store/useGreenhouseStore';
import { PALETTES, DESIGN_TOKENS } from '../theme/palette';
import { UserProfile } from '../types/auth.types';
import { DrawerParamList } from '../types/navigation.types';

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<DrawerNavigationProp<DrawerParamList>>();
  const { theme, toggleTheme } = useGreenhouseStore();
  const {
    profile,
    usersList,
    isLoadingUsers,
    fetchAllProfiles,
    createOperatorAccount,
    updateUserAccount,
    deleteUserAccount,
  } = useAuthStore();

  const colors = PALETTES[theme];
  const isAdmin = profile?.role === 'admin';

  // Estado para Modal de Crear Usuario
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Estado para Modal de Editar Usuario
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editIsActive, setEditIsActive] = useState(true);

  // Estado para Modal de Confirmación de Eliminación
  const [deletingUser, setDeletingUser] = useState<UserProfile | null>(null);

  // Estado de operación y retroalimentación
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    fetchAllProfiles();
  }, [fetchAllProfiles]);

  const handleOpenCreateModal = () => {
    if (!isAdmin) return;
    setNewFullName('');
    setNewEmail('');
    setNewPassword('');
    setFeedbackMsg(null);
    setShowCreateModal(true);
  };

  const handleCreateUser = async () => {
    if (!isAdmin) return;
    if (!newFullName.trim() || !newEmail.trim() || newPassword.length < 6) {
      setFeedbackMsg({
        type: 'error',
        text: 'Completa todos los campos. La contraseña temporal requiere mínimo 6 caracteres.',
      });
      return;
    }

    setIsSubmitting(true);
    const result = await createOperatorAccount({
      email: newEmail,
      password: newPassword,
      fullName: newFullName,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setFeedbackMsg({ type: 'error', text: result.error || 'Error al crear usuario.' });
      return;
    }

    setShowCreateModal(false);
    setFeedbackMsg({
      type: 'success',
      text: 'Cuenta de Operador creada correctamente.',
    });
  };

  const handleOpenEditModal = (targetUser: UserProfile) => {
    if (!isAdmin) return;
    setEditingUser(targetUser);
    setEditFullName(targetUser.full_name);
    setEditIsActive(targetUser.is_active);
    setFeedbackMsg(null);
  };

  const handleSaveEdit = async () => {
    if (!isAdmin || !editingUser) return;
    if (!editFullName.trim()) {
      setFeedbackMsg({ type: 'error', text: 'El nombre no puede estar vacío.' });
      return;
    }

    setIsSubmitting(true);
    const result = await updateUserAccount({
      userId: editingUser.id,
      fullName: editFullName,
      isActive: editIsActive,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setFeedbackMsg({ type: 'error', text: result.error || 'Error al actualizar.' });
      return;
    }

    setEditingUser(null);
    setFeedbackMsg({
      type: 'success',
      text: 'Datos del usuario actualizados correctamente.',
    });
  };

  const handleConfirmDelete = async () => {
    if (!isAdmin || !deletingUser) return;
    setIsSubmitting(true);
    const result = await deleteUserAccount(deletingUser.id);
    setIsSubmitting(false);

    if (!result.ok) {
      setDeletingUser(null);
      setFeedbackMsg({ type: 'error', text: result.error || 'No se pudo eliminar.' });
      return;
    }

    setDeletingUser(null);
    setFeedbackMsg({
      type: 'success',
      text: 'La cuenta de usuario fue eliminada permanentemente.',
    });
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Cabecera Superior con Menú Hamburguesa (48x48dp) y Cambio de Tema */}
      <View style={styles.header}>
        <View style={styles.headerLeftRow}>
          <TouchableOpacity
            hitSlop={DESIGN_TOKENS.touchTarget.hitSlop}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Abrir menú de navegación"
          >
            <MaterialCommunityIcons name="menu" size={22} color={colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.headerTextBox}>
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.eyebrow, { color: colors.primary }]}
            >
              ADMINISTRACIÓN Y ACCESO RBAC
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.title, { color: colors.textPrimary }]}
              accessibilityRole="header"
            >
              Configuración
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            hitSlop={DESIGN_TOKENS.touchTarget.hitSlop}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            onPress={() => navigation.navigate('Dashboard')}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Volver al Panel de Monitoreo"
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={21}
              color={colors.textPrimary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            hitSlop={DESIGN_TOKENS.touchTarget.hitSlop}
            style={[
              styles.iconBtn,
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
      </View>

      {/* Banner de Restricción para Operadores (NO Admin) */}
      {!isAdmin && (
        <View
          style={[
            styles.restrictionBanner,
            { backgroundColor: colors.surface, borderColor: colors.warning },
          ]}
          accessible={true}
          accessibilityRole="alert"
        >
          <View
            style={[
              styles.restrictionIconBox,
              { backgroundColor: `${colors.warning}18` },
            ]}
          >
            <MaterialCommunityIcons
              name="shield-lock-outline"
              size={24}
              color={colors.warning}
            />
          </View>
          <View style={styles.restrictionTextContainer}>
            <Text
              maxFontSizeMultiplier={1.25}
              style={[styles.restrictionTitle, { color: colors.textPrimary }]}
            >
              Modo de Solo Lectura (Rol: Operador)
            </Text>
            <Text
              maxFontSizeMultiplier={1.25}
              style={[styles.restrictionDescription, { color: colors.textSecondary }]}
            >
              Solo el Administrador del sistema tiene permisos para gestionar cuentas de
              usuario.
            </Text>
          </View>
        </View>
      )}

      {/* Mensaje de confirmación o error de operación */}
      {feedbackMsg && (
        <View
          style={[
            styles.feedbackBanner,
            {
              backgroundColor:
                feedbackMsg.type === 'success'
                  ? `${colors.success}16`
                  : `${colors.danger}16`,
              borderColor:
                feedbackMsg.type === 'success' ? colors.success : colors.danger,
            },
          ]}
          accessible={true}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          <MaterialCommunityIcons
            name={
              feedbackMsg.type === 'success'
                ? 'check-circle-outline'
                : 'alert-circle-outline'
            }
            size={20}
            color={feedbackMsg.type === 'success' ? colors.success : colors.danger}
          />
          <Text
            maxFontSizeMultiplier={1.2}
            style={[
              styles.feedbackText,
              {
                color: feedbackMsg.type === 'success' ? colors.success : colors.danger,
              },
            ]}
          >
            {feedbackMsg.text}
          </Text>
        </View>
      )}

      {/* Panel Principal de Gestión de Usuarios */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionTitleBox}>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.sectionTitle, { color: colors.textPrimary }]}
            >
              Cuentas de Usuario del Invernadero
            </Text>
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.sectionSubtitle, { color: colors.textSecondary }]}
            >
              1 Administrador único y operadores autorizados para control de riego.
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.addUserBtn,
              {
                backgroundColor: isAdmin ? colors.primary : colors.surfaceElevated,
                borderColor: isAdmin ? colors.primary : colors.border,
                opacity: isAdmin ? 1 : 0.55,
              },
            ]}
            disabled={!isAdmin}
            onPress={handleOpenCreateModal}
            activeOpacity={0.78}
            accessibilityRole="button"
            accessibilityState={{ disabled: !isAdmin }}
            accessibilityLabel={
              isAdmin
                ? 'Añadir nuevo usuario operador'
                : 'Añadir usuario bloqueado: requiere rol de Administrador'
            }
          >
            <MaterialCommunityIcons
              name="account-plus-outline"
              size={18}
              color={isAdmin ? '#FFFFFF' : colors.textSecondary}
            />
            <Text
              maxFontSizeMultiplier={1.2}
              style={[
                styles.addUserBtnText,
                { color: isAdmin ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              Añadir Usuario
            </Text>
          </TouchableOpacity>
        </View>

        {/* Lista de Usuarios */}
        {isLoadingUsers ? (
          <View style={styles.loaderBox}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.loaderText, { color: colors.textSecondary }]}
            >
              Cargando directorio de usuarios...
            </Text>
          </View>
        ) : (
          <View style={styles.usersListContainer}>
            {usersList.map((u) => {
              const isRowAdmin = u.role === 'admin';
              const isSelf = u.id === profile?.id;

              return (
                <View
                  key={u.id}
                  style={[
                    styles.userRowCard,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.userRowInfo}>
                    <View style={styles.userNameLine}>
                      <Text
                        maxFontSizeMultiplier={1.25}
                        style={[styles.userRowName, { color: colors.textPrimary }]}
                      >
                        {u.full_name} {isSelf ? '(Tú)' : ''}
                      </Text>

                      <View
                        style={[
                          styles.smallBadge,
                          {
                            backgroundColor: isRowAdmin
                              ? `${colors.primary}20`
                              : `${colors.success}20`,
                            borderColor: isRowAdmin ? colors.primary : colors.success,
                          },
                        ]}
                      >
                        <Text
                          maxFontSizeMultiplier={1.1}
                          style={[
                            styles.smallBadgeText,
                            { color: isRowAdmin ? colors.primary : colors.success },
                          ]}
                        >
                          {isRowAdmin ? 'ADMIN ÚNICO' : 'OPERADOR'}
                        </Text>
                      </View>

                      {!u.is_active && (
                        <View
                          style={[
                            styles.smallBadge,
                            {
                              backgroundColor: `${colors.danger}20`,
                              borderColor: colors.danger,
                            },
                          ]}
                        >
                          <Text
                            maxFontSizeMultiplier={1.1}
                            style={[styles.smallBadgeText, { color: colors.danger }]}
                          >
                            SUSPENDIDO
                          </Text>
                        </View>
                      )}
                    </View>

                    <Text
                      maxFontSizeMultiplier={1.2}
                      style={[styles.userRowEmail, { color: colors.textSecondary }]}
                    >
                      {u.email}
                    </Text>
                  </View>

                  {/* Botones de Acción por fila (Editar / Eliminar) */}
                  <View style={styles.userRowActions}>
                    <TouchableOpacity
                      style={[
                        styles.rowActionBtn,
                        {
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          opacity: isAdmin ? 1 : 0.45,
                        },
                      ]}
                      disabled={!isAdmin}
                      onPress={() => handleOpenEditModal(u)}
                      accessibilityRole="button"
                      accessibilityState={{ disabled: !isAdmin }}
                      accessibilityLabel={`Editar usuario ${u.full_name}`}
                    >
                      <MaterialCommunityIcons
                        name="pencil-outline"
                        size={18}
                        color={isAdmin ? colors.textPrimary : colors.textSecondary}
                      />
                    </TouchableOpacity>

                    {/* Impedir siempre que el Admin único se elimine a sí mismo */}
                    <TouchableOpacity
                      style={[
                        styles.rowActionBtn,
                        {
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          opacity: isAdmin && !isRowAdmin && !isSelf ? 1 : 0.35,
                        },
                      ]}
                      disabled={!isAdmin || isRowAdmin || isSelf}
                      onPress={() => setDeletingUser(u)}
                      accessibilityRole="button"
                      accessibilityState={{
                        disabled: !isAdmin || isRowAdmin || isSelf,
                      }}
                      accessibilityLabel={
                        isRowAdmin || isSelf
                          ? `Eliminación protegida para el Administrador ${u.full_name}`
                          : `Eliminar usuario ${u.full_name}`
                      }
                    >
                      <MaterialCommunityIcons
                        name="trash-can-outline"
                        size={18}
                        color={
                          isAdmin && !isRowAdmin && !isSelf
                            ? colors.danger
                            : colors.textSecondary
                        }
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>

      {/* MODAL 1: AÑADIR NUEVO OPERADOR (SOLO ADMIN) */}
      <Modal
        visible={showCreateModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            accessible={true}
            accessibilityViewIsModal={true}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.modalEyebrow, { color: colors.primary }]}
            >
              NUEVA CUENTA DE OPERADOR
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.modalTitle, { color: colors.textPrimary }]}
            >
              Añadir Usuario al Invernadero
            </Text>
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.modalSubtitle, { color: colors.textSecondary }]}
            >
              Se asignará automáticamente el rol de Operador para monitoreo y control de
              riego.
            </Text>

            <View style={styles.formField}>
              <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>
                Nombre completo
              </Text>
              <TextInput
                value={newFullName}
                onChangeText={setNewFullName}
                placeholder="Ej. Ing. Carlos Méndez"
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.modalInput,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                accessibilityLabel="Nombre completo del nuevo operador"
              />
            </View>

            <View style={styles.formField}>
              <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>
                Correo electrónico
              </Text>
              <TextInput
                value={newEmail}
                onChangeText={setNewEmail}
                placeholder="carlos.mendez@itsn.edu.mx"
                placeholderTextColor={colors.textSecondary}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[
                  styles.modalInput,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                accessibilityLabel="Correo electrónico del nuevo operador"
              />
            </View>

            <View style={styles.formField}>
              <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>
                Contraseña temporal (mín. 6 caracteres)
              </Text>
              <View
                style={[
                  styles.passwordInputRow,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                  },
                ]}
              >
                <TextInput
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="Contraseña inicial"
                  placeholderTextColor={colors.textSecondary}
                  secureTextEntry={!showNewPassword}
                  autoCapitalize="none"
                  style={[styles.passwordFieldInput, { color: colors.textPrimary }]}
                  accessibilityLabel="Contraseña temporal para el nuevo usuario"
                />
                <TouchableOpacity
                  style={styles.eyeIconBtn}
                  onPress={() => setShowNewPassword((p) => !p)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showNewPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                  }
                >
                  <MaterialCommunityIcons
                    name={showNewPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[
                  styles.modalSecondaryBtn,
                  { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
                ]}
                disabled={isSubmitting}
                onPress={() => setShowCreateModal(false)}
                accessibilityRole="button"
                accessibilityLabel="Cancelar creación de usuario"
              >
                <Text style={[styles.modalBtnText, { color: colors.textPrimary }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalPrimaryBtn, { backgroundColor: colors.primary }]}
                disabled={isSubmitting}
                onPress={handleCreateUser}
                accessibilityRole="button"
                accessibilityLabel="Crear cuenta de operador"
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={[styles.modalBtnText, { color: '#FFFFFF' }]}>
                    Crear Usuario
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL 2: EDITAR USUARIO EXISTENTE (SOLO ADMIN) */}
      <Modal
        visible={editingUser !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setEditingUser(null)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            accessible={true}
            accessibilityViewIsModal={true}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.modalEyebrow, { color: colors.primary }]}
            >
              MODIFICAR CUENTA
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.modalTitle, { color: colors.textPrimary }]}
            >
              {editingUser?.email}
            </Text>

            <View style={styles.formField}>
              <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>
                Nombre completo
              </Text>
              <TextInput
                value={editFullName}
                onChangeText={setEditFullName}
                style={[
                  styles.modalInput,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                accessibilityLabel="Editar nombre completo"
              />
            </View>

            {/* Estado Activo / Suspendido (Bloqueado para el propio Admin único) */}
            {editingUser?.role !== 'admin' && (
              <View style={styles.formField}>
                <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>
                  Estado de acceso al sistema
                </Text>
                <View style={styles.statusToggleRow}>
                  <TouchableOpacity
                    style={[
                      styles.statusOptionBtn,
                      {
                        backgroundColor: editIsActive
                          ? `${colors.success}20`
                          : colors.surfaceElevated,
                        borderColor: editIsActive ? colors.success : colors.border,
                      },
                    ]}
                    onPress={() => setEditIsActive(true)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: editIsActive }}
                    accessibilityLabel="Estado Activo"
                  >
                    <Text
                      style={{
                        color: editIsActive ? colors.success : colors.textSecondary,
                        fontWeight: '700',
                      }}
                    >
                      Activo
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.statusOptionBtn,
                      {
                        backgroundColor: !editIsActive
                          ? `${colors.danger}20`
                          : colors.surfaceElevated,
                        borderColor: !editIsActive ? colors.danger : colors.border,
                      },
                    ]}
                    onPress={() => setEditIsActive(false)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: !editIsActive }}
                    accessibilityLabel="Estado Suspendido"
                  >
                    <Text
                      style={{
                        color: !editIsActive ? colors.danger : colors.textSecondary,
                        fontWeight: '700',
                      }}
                    >
                      Suspendido
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[
                  styles.modalSecondaryBtn,
                  { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
                ]}
                disabled={isSubmitting}
                onPress={() => setEditingUser(null)}
                accessibilityRole="button"
                accessibilityLabel="Cancelar edición"
              >
                <Text style={[styles.modalBtnText, { color: colors.textPrimary }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalPrimaryBtn, { backgroundColor: colors.primary }]}
                disabled={isSubmitting}
                onPress={handleSaveEdit}
                accessibilityRole="button"
                accessibilityLabel="Guardar cambios del usuario"
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={[styles.modalBtnText, { color: '#FFFFFF' }]}>
                    Guardar
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL 3: CONFIRMACIÓN DE ELIMINACIÓN DE SEGURIDAD */}
      <Modal
        visible={deletingUser !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDeletingUser(null)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            accessible={true}
            accessibilityViewIsModal={true}
            accessibilityRole="alert"
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.modalEyebrow, { color: colors.danger }]}
            >
              CONFIRMACIÓN DE SEGURIDAD
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.modalTitle, { color: colors.textPrimary }]}
            >
              ¿Eliminar a {deletingUser?.full_name}?
            </Text>
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.modalSubtitle, { color: colors.textSecondary }]}
            >
              Esta acción revocará de inmediato el acceso de {deletingUser?.email} al
              Invernadero ITSN y no se puede deshacer.
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[
                  styles.modalSecondaryBtn,
                  { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
                ]}
                disabled={isSubmitting}
                onPress={() => setDeletingUser(null)}
                accessibilityRole="button"
                accessibilityLabel="Cancelar eliminación"
              >
                <Text style={[styles.modalBtnText, { color: colors.textPrimary }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalPrimaryBtn, { backgroundColor: colors.danger }]}
                disabled={isSubmitting}
                onPress={handleConfirmDelete}
                accessibilityRole="button"
                accessibilityLabel="Confirmar eliminación definitiva del usuario"
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={[styles.modalBtnText, { color: '#FFFFFF' }]}>
                    Eliminar Cuenta
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  headerLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  headerTextBox: {
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBtn: {
    width: DESIGN_TOKENS.touchTarget.minWidth,
    height: DESIGN_TOKENS.touchTarget.minHeight,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  title: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 30,
  },
  restrictionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: DESIGN_TOKENS.radius.lg,
    borderWidth: 1,
    gap: 14,
  },
  restrictionIconBox: {
    width: 44,
    height: 44,
    borderRadius: DESIGN_TOKENS.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restrictionTextContainer: {
    flex: 1,
    gap: 2,
  },
  restrictionTitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 15,
    fontWeight: '700',
  },
  restrictionDescription: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    lineHeight: 19,
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    gap: 10,
  },
  feedbackText: {
    flex: 1,
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    fontWeight: '600',
  },
  sectionCard: {
    borderRadius: DESIGN_TOKENS.radius.lg,
    borderWidth: 1,
    padding: 20,
    gap: 18,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  sectionTitleBox: {
    flex: 1,
    minWidth: 200,
  },
  sectionTitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 18,
    fontWeight: '700',
  },
  sectionSubtitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  addUserBtn: {
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    gap: 8,
  },
  addUserBtnText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 14,
    fontWeight: '700',
  },
  loaderBox: {
    paddingVertical: 28,
    alignItems: 'center',
    gap: 10,
  },
  loaderText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
  },
  usersListContainer: {
    gap: 12,
  },
  userRowCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    gap: 12,
  },
  userRowInfo: {
    flex: 1,
    gap: 4,
  },
  userNameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  userRowName: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 15,
    fontWeight: '700',
  },
  smallBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: DESIGN_TOKENS.radius.pill,
    borderWidth: 1,
  },
  smallBadgeText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  userRowEmail: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
  },
  userRowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rowActionBtn: {
    width: DESIGN_TOKENS.touchTarget.minWidth,
    height: DESIGN_TOKENS.touchTarget.minHeight,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 18, 17, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalBox: {
    width: '100%',
    maxWidth: 400,
    borderRadius: DESIGN_TOKENS.radius.lg,
    borderWidth: 1,
    padding: 22,
    gap: 14,
  },
  modalEyebrow: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  modalTitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 19,
    fontWeight: '700',
  },
  modalSubtitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    lineHeight: 19,
  },
  formField: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    fontWeight: '600',
  },
  modalInput: {
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  passwordInputRow: {
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    paddingLeft: 14,
    paddingRight: 6,
  },
  passwordFieldInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 10,
  },
  eyeIconBtn: {
    width: DESIGN_TOKENS.touchTarget.minWidth,
    height: DESIGN_TOKENS.touchTarget.minHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusToggleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statusOptionBtn: {
    flex: 1,
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  modalSecondaryBtn: {
    flex: 1,
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalPrimaryBtn: {
    flex: 1,
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    borderRadius: DESIGN_TOKENS.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 14,
    fontWeight: '700',
  },
});