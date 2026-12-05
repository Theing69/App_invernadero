// src/components/CustomDrawerContent.tsx
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
} from '@react-navigation/drawer';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuthStore } from '../store/useAuthStore';
import { useGreenhouseStore } from '../store/useGreenhouseStore';
import { PALETTES, DESIGN_TOKENS } from '../theme/palette';
import { DrawerParamList } from '../types/navigation.types';

interface NavMenuItem {
  route: keyof DrawerParamList;
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  accessibilityLabel: string;
}

const MENU_ITEMS: NavMenuItem[] = [
  {
    route: 'Dashboard',
    label: 'Panel Principal',
    icon: 'view-dashboard-outline',
    accessibilityLabel: 'Ir al Panel Principal de Monitoreo del Invernadero',
  },
  {
    route: 'Map',
    label: 'Ubicación del Invernadero',
    icon: 'map-marker-radius-outline',
    accessibilityLabel: 'Ir al Mapa y Ubicación del Invernadero ITSN',
  },
  {
    route: 'Settings',
    label: 'Configuración',
    icon: 'cog-outline',
    accessibilityLabel: 'Ir a Configuración y Gestión de Usuarios',
  },
];

export const CustomDrawerContent: React.FC<DrawerContentComponentProps> = (props) => {
  const { navigation, state } = props;
  const { theme } = useGreenhouseStore();
  const { profile, signOut } = useAuthStore();

  const colors = PALETTES[theme];
  const isAdmin = profile?.role === 'admin';
  const currentRoute = state.routes[state.index]?.name as keyof DrawerParamList | undefined;

  const handleNavigate = (route: keyof DrawerParamList) => {
    navigation.navigate(route);
  };

  const handleSignOut = async () => {
    navigation.closeDrawer();
    await signOut();
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.surface, borderRightColor: colors.border },
      ]}
    >
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabecera del Drawer con botón cerrar 48x48dp */}
        <View style={[styles.drawerHeader, { borderBottomColor: colors.border }]}>
          <View style={styles.brandRow}>
            <MaterialCommunityIcons name="sprout" size={22} color={colors.primary} />
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.drawerBrandText, { color: colors.textPrimary }]}
            >
              Invernadero ITSN
            </Text>
          </View>

          <TouchableOpacity
            hitSlop={DESIGN_TOKENS.touchTarget.hitSlop}
            style={[
              styles.closeBtn,
              { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            ]}
            onPress={() => navigation.closeDrawer()}
            accessibilityRole="button"
            accessibilityLabel="Cerrar menú de navegación"
          >
            <MaterialCommunityIcons
              name="close"
              size={20}
              color={colors.textPrimary}
            />
          </TouchableOpacity>
        </View>

        {/* Tarjeta de Usuario Activo y Badge de Rol */}
        <View
          style={[
            styles.userCard,
            { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
          ]}
          accessible={true}
          accessibilityLabel={`Usuario activo: ${
            profile?.full_name || 'Usuario'
          }. Correo: ${profile?.email || ''}. Rol: ${
            isAdmin ? 'Administrador' : 'Operador'
          }.`}
        >
          <View style={styles.userAvatarRow}>
            <View
              style={[
                styles.avatarCircle,
                { backgroundColor: `${colors.primary}20`, borderColor: colors.primary },
              ]}
            >
              <MaterialCommunityIcons
                name={isAdmin ? 'shield-crown-outline' : 'account-check-outline'}
                size={22}
                color={colors.primary}
              />
            </View>
            <View style={styles.userInfoText}>
              <Text
                maxFontSizeMultiplier={1.2}
                numberOfLines={1}
                style={[styles.userName, { color: colors.textPrimary }]}
              >
                {profile?.full_name || 'Usuario ITSN'}
              </Text>
              <Text
                maxFontSizeMultiplier={1.15}
                numberOfLines={1}
                style={[styles.userEmail, { color: colors.textSecondary }]}
              >
                {profile?.email || ''}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.roleBadge,
              {
                backgroundColor: isAdmin
                  ? `${colors.primary}18`
                  : `${colors.success}18`,
                borderColor: isAdmin ? colors.primary : colors.success,
              },
            ]}
          >
            <View
              style={[
                styles.roleDot,
                { backgroundColor: isAdmin ? colors.primary : colors.success },
              ]}
            />
            <Text
              maxFontSizeMultiplier={1.15}
              style={[
                styles.roleBadgeText,
                { color: isAdmin ? colors.primary : colors.success },
              ]}
            >
              {isAdmin ? 'ROL: ADMINISTRADOR ÚNICO' : 'ROL: OPERADOR'}
            </Text>
          </View>
        </View>

        {/* Opciones de Navegación */}
        <View style={styles.navSection}>
          <Text
            maxFontSizeMultiplier={1.15}
            style={[styles.navSectionTitle, { color: colors.textSecondary }]}
          >
            NAVEGACIÓN
          </Text>

          {MENU_ITEMS.map((item) => {
            const isActive = currentRoute === item.route;
            return (
              <TouchableOpacity
                key={item.route}
                style={[
                  styles.navItem,
                  {
                    backgroundColor: isActive ? `${colors.primary}18` : 'transparent',
                    borderColor: isActive ? `${colors.primary}55` : 'transparent',
                  },
                ]}
                onPress={() => handleNavigate(item.route)}
                activeOpacity={0.75}
                accessibilityRole="menuitem"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={item.accessibilityLabel}
              >
                <MaterialCommunityIcons
                  name={item.icon}
                  size={21}
                  color={isActive ? colors.primary : colors.textSecondary}
                />
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[
                    styles.navItemText,
                    {
                      color: isActive ? colors.textPrimary : colors.textSecondary,
                      fontWeight: isActive ? '700' : '500',
                    },
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </DrawerContentScrollView>

      {/* Pie del Drawer: Botón Cerrar Sesión */}
      <View style={[styles.drawerFooter, { borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[
            styles.logoutBtn,
            {
              backgroundColor: `${colors.danger}14`,
              borderColor: `${colors.danger}45`,
            },
          ]}
          onPress={handleSignOut}
          activeOpacity={0.78}
          accessibilityRole="button"
          accessibilityLabel="Cerrar sesión de la cuenta actual"
        >
          <MaterialCommunityIcons name="logout" size={20} color={colors.danger} />
          <Text
            maxFontSizeMultiplier={1.2}
            style={[styles.logoutBtnText, { color: colors.danger }]}
          >
            Cerrar Sesión
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRightWidth: 1,
    paddingHorizontal: 18,
    paddingBottom: 24,
  },
  scrollContent: {
    paddingTop: 14,
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  drawerBrandText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 17,
    fontWeight: '700',
  },
  closeBtn: {
    width: DESIGN_TOKENS.touchTarget.minWidth,
    height: DESIGN_TOKENS.touchTarget.minHeight,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userCard: {
    marginTop: 18,
    padding: 14,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    gap: 12,
  },
  userAvatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfoText: {
    flex: 1,
  },
  userName: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 15,
    fontWeight: '700',
  },
  userEmail: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 12,
    marginTop: 2,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: DESIGN_TOKENS.radius.pill,
    borderWidth: 1,
    gap: 6,
  },
  roleDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  roleBadgeText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  navSection: {
    marginTop: 22,
    gap: 8,
  },
  navSectionTitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  navItem: {
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    gap: 12,
  },
  navItemText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 15,
  },
  drawerFooter: {
    paddingTop: 16,
    borderTopWidth: 1,
  },
  logoutBtn: {
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    paddingVertical: 12,
    gap: 8,
  },
  logoutBtnText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 14,
    fontWeight: '700',
  },
});
