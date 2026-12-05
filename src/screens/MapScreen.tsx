// src/screens/MapScreen.tsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Platform,
  ScrollView,
} from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { useGreenhouseStore } from '../store/useGreenhouseStore';
import { PALETTES, DESIGN_TOKENS } from '../theme/palette';

const GREENHOUSE_COORDS = {
  latitude: 21.371417,
  longitude: -102.869333,
};

const GREENHOUSE_REGION: Region = {
  ...GREENHOUSE_COORDS,
  latitudeDelta: 0.008,
  longitudeDelta: 0.008,
};

const GREENHOUSE_TITLE = 'Invernadero ITSN';
const GREENHOUSE_DESCRIPTION =
  '94CJ+H77 Col. Lindavista, Zacatecas (21°22\'17.1"N 102°52\'09.6"W)';

interface UserCoords {
  latitude: number;
  longitude: number;
}

/**
 * Calcula la distancia en metros entre dos coordenadas usando la fórmula de Haversine.
 */
function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Radio terrestre en metros
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(2)} km`;
}

export const MapScreen: React.FC = () => {
  const navigation = useNavigation();
  const { theme, toggleTheme } = useGreenhouseStore();
  const colors = PALETTES[theme];

  const mapRef = useRef<MapView | null>(null);
  const [userLocation, setUserLocation] = useState<UserCoords | null>(null);
  const [distanceMeters, setDistanceMeters] = useState<number | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState<boolean>(true);
  const [locationError, setLocationError] = useState<string | null>(null);

  const fetchUserLocation = useCallback(async (centerOnUser = false) => {
    setIsLoadingLocation(true);
    setLocationError(null);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationError(
          'Permiso de ubicación denegado. Activa el acceso a ubicación para ver tu posición y calcular la distancia.'
        );
        setIsLoadingLocation(false);
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const coords: UserCoords = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      setUserLocation(coords);
      setDistanceMeters(
        calculateDistanceMeters(
          coords.latitude,
          coords.longitude,
          GREENHOUSE_COORDS.latitude,
          GREENHOUSE_COORDS.longitude
        )
      );

      if (centerOnUser && mapRef.current) {
        mapRef.current.animateToRegion(
          {
            ...coords,
            latitudeDelta: 0.008,
            longitudeDelta: 0.008,
          },
          600
        );
      }
    } catch {
      setLocationError(
        'No fue posible obtener tu ubicación actual. Verifica que el GPS esté encendido.'
      );
    } finally {
      setIsLoadingLocation(false);
    }
  }, []);

  useEffect(() => {
    fetchUserLocation(false);
  }, [fetchUserLocation]);

  const handleCenterGreenhouse = () => {
    mapRef.current?.animateToRegion(GREENHOUSE_REGION, 600);
  };

  const handleCenterUser = () => {
    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          ...userLocation,
          latitudeDelta: 0.008,
          longitudeDelta: 0.008,
        },
        600
      );
    } else {
      fetchUserLocation(true);
    }
  };

  const handleOpenExternalDirections = async () => {
    const dest = `${GREENHOUSE_COORDS.latitude},${GREENHOUSE_COORDS.longitude}`;
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${dest}`;

    if (Platform.OS === 'ios') {
      const appleMapsUrl = `maps://app?daddr=${dest}&q=${encodeURIComponent(
        GREENHOUSE_TITLE
      )}`;
      const canOpenApple = await Linking.canOpenURL(appleMapsUrl);
      if (canOpenApple) {
        await Linking.openURL(appleMapsUrl);
        return;
      }
    }

    await Linking.openURL(googleMapsUrl);
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Encabezado Editorial con Botón de Drawer y Cambio de Tema */}
      <View style={styles.header}>
        <View style={styles.headerLeftGroup}>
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
              GEOLOCALIZACIÓN EN TIEMPO REAL
            </Text>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.title, { color: colors.textPrimary }]}
              accessibilityRole="header"
            >
              Ubicación del Invernadero
            </Text>
          </View>
        </View>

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

      {/* Tarjeta de Mapa Interactivo */}
      <View
        style={[
          styles.mapCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            initialRegion={GREENHOUSE_REGION}
            showsUserLocation={true}
            showsMyLocationButton={false}
            showsCompass={true}
          >
            {/* Marcador Fijo del Invernadero ITSN */}
            <Marker
              coordinate={GREENHOUSE_COORDS}
              title={GREENHOUSE_TITLE}
              description={GREENHOUSE_DESCRIPTION}
              pinColor={colors.primary}
            />

            {/* Marcador Propio de la Ubicación Actual del Usuario */}
            {userLocation && (
              <Marker
                coordinate={userLocation}
                title="Mi ubicación actual"
                description={
                  distanceMeters !== null
                    ? `A ${formatDistance(distanceMeters)} del Invernadero ITSN`
                    : 'Posición GPS del dispositivo'
                }
                pinColor={colors.success}
              />
            )}
          </MapView>

          {/* Controles Flotantes Rápidos sobre el Mapa */}
          <View style={styles.floatingControls}>
            <TouchableOpacity
              style={[
                styles.floatingBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
              onPress={handleCenterGreenhouse}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Centrar mapa en el Invernadero ITSN"
            >
              <MaterialCommunityIcons name="sprout" size={20} color={colors.primary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.floatingBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
              onPress={handleCenterUser}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Centrar mapa en mi ubicación actual"
            >
              {isLoadingLocation ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <MaterialCommunityIcons
                  name="crosshairs-gps"
                  size={20}
                  color={colors.textPrimary}
                />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Información del Invernadero y Distancia */}
        <View style={styles.infoBody}>
          <View style={styles.locationHeaderRow}>
            <View
              style={[
                styles.locationBadgeIcon,
                { backgroundColor: `${colors.primary}18`, borderColor: `${colors.primary}45` },
              ]}
            >
              <MaterialCommunityIcons
                name="map-marker-radius-outline"
                size={22}
                color={colors.primary}
              />
            </View>
            <View style={styles.locationTitleCol}>
              <Text
                maxFontSizeMultiplier={1.25}
                style={[styles.locationTitle, { color: colors.textPrimary }]}
              >
                {GREENHOUSE_TITLE}
              </Text>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.locationAddress, { color: colors.textSecondary }]}
              >
                {GREENHOUSE_DESCRIPTION}
              </Text>
            </View>
          </View>

          {/* Tarjeta de Distancia Calculada */}
          <View
            style={[
              styles.distanceCard,
              { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            ]}
          >
            <View style={styles.distanceRow}>
              <MaterialCommunityIcons
                name="map-marker-distance"
                size={20}
                color={colors.primary}
              />
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.distanceLabel, { color: colors.textSecondary }]}
              >
                Distancia desde tu ubicación:
              </Text>
            </View>

            {isLoadingLocation ? (
              <View style={styles.distanceLoadingRow}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[styles.distancePending, { color: colors.textSecondary }]}>
                  Obteniendo GPS...
                </Text>
              </View>
            ) : distanceMeters !== null ? (
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.distanceValue, { color: colors.textPrimary }]}
              >
                {formatDistance(distanceMeters)}
              </Text>
            ) : (
              <Text style={[styles.distancePending, { color: colors.warning }]}>
                No disponible
              </Text>
            )}
          </View>

          {/* Aviso de Error o Permiso Denegado */}
          {locationError && (
            <View
              style={[
                styles.errorBanner,
                {
                  backgroundColor: `${colors.warning}14`,
                  borderColor: `${colors.warning}55`,
                },
              ]}
              accessible={true}
              accessibilityRole="alert"
            >
              <MaterialCommunityIcons
                name="alert-circle-outline"
                size={18}
                color={colors.warning}
              />
              <Text style={[styles.errorText, { color: colors.textPrimary }]}>
                {locationError}
              </Text>
            </View>
          )}

          {/* Controles Rápidos de Navegación */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[
                styles.secondaryBtn,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
              onPress={handleCenterGreenhouse}
              activeOpacity={0.78}
              accessibilityRole="button"
              accessibilityLabel="Centrar en el Invernadero"
            >
              <MaterialCommunityIcons name="sprout" size={18} color={colors.primary} />
              <Text
                maxFontSizeMultiplier={1.15}
                style={[styles.secondaryBtnText, { color: colors.textPrimary }]}
              >
                Invernadero
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.secondaryBtn,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
              onPress={handleCenterUser}
              activeOpacity={0.78}
              accessibilityRole="button"
              accessibilityLabel="Centrar en mi ubicación"
            >
              <MaterialCommunityIcons
                name="crosshairs-gps"
                size={18}
                color={colors.success}
              />
              <Text
                maxFontSizeMultiplier={1.15}
                style={[styles.secondaryBtnText, { color: colors.textPrimary }]}
              >
                Mi Ubicación
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
            onPress={handleOpenExternalDirections}
            activeOpacity={0.82}
            accessibilityRole="button"
            accessibilityLabel="Abrir indicaciones en Google Maps o Apple Maps hacia el Invernadero ITSN"
          >
            <MaterialCommunityIcons name="directions" size={20} color="#FFFFFF" />
            <Text maxFontSizeMultiplier={1.2} style={styles.primaryBtnText}>
              Cómo llegar (Maps)
            </Text>
          </TouchableOpacity>
        </View>
      </View>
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
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  headerTextBox: {
    flex: 1,
    paddingRight: 10,
  },
  eyebrow: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.0,
    marginBottom: 3,
  },
  title: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 23,
    fontWeight: '700',
    letterSpacing: -0.3,
    lineHeight: 28,
  },
  iconBtn: {
    width: DESIGN_TOKENS.touchTarget.minWidth,
    height: DESIGN_TOKENS.touchTarget.minHeight,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapCard: {
    borderRadius: DESIGN_TOKENS.radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  mapContainer: {
    height: 340,
    width: '100%',
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  floatingControls: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    gap: 10,
  },
  floatingBtn: {
    width: 44,
    height: 44,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
  },
  infoBody: {
    padding: 16,
    gap: 14,
  },
  locationHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  locationBadgeIcon: {
    width: 42,
    height: 42,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationTitleCol: {
    flex: 1,
  },
  locationTitle: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 17,
    fontWeight: '700',
  },
  locationAddress: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    marginTop: 3,
    lineHeight: 18,
  },
  distanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  distanceLabel: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    fontWeight: '500',
  },
  distanceValue: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 17,
    fontWeight: '700',
  },
  distanceLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  distancePending: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    fontWeight: '600',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
  },
  errorText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    gap: 8,
    paddingHorizontal: 12,
  },
  secondaryBtnText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 14,
    fontWeight: '600',
  },
  primaryBtn: {
    minHeight: DESIGN_TOKENS.touchTarget.minHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: DESIGN_TOKENS.radius.md,
    gap: 8,
    paddingHorizontal: 16,
  },
  primaryBtnText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
