// src/components/TelemetryChart.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, useWindowDimensions, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import { Text as SvgText } from 'react-native-svg';
import { TelemetryHistoryPoint, ThemeColors, WingId } from '../types/iot.types';
import { DESIGN_TOKENS } from '../theme/palette';

interface TelemetryChartProps {
  history: TelemetryHistoryPoint[];
  colors: ThemeColors;
}

type ChartMetric = 'MOISTURE' | 'TEMPERATURE';

interface SelectedPoint {
  index: number;
  value: number;
  label: string;
}

const clampMoisture = (value: number): number => {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
};

export const TelemetryChart: React.FC<TelemetryChartProps> = ({ history, colors }) => {
  const { width: windowWidth } = useWindowDimensions();
  const [selectedWing, setSelectedWing] = useState<WingId>('left');
  const [selectedMetric, setSelectedMetric] = useState<ChartMetric>('MOISTURE');
  const [selectedPoint, setSelectedPoint] = useState<SelectedPoint | null>(null);

  const labels = history.map((pt) => pt.timestamp);
  const isLeft = selectedWing === 'left';
  const isMoisture = selectedMetric === 'MOISTURE';
  const wingLabel = isLeft ? 'Ala Izquierda' : 'Ala Derecha';
  const moistureColor = isLeft ? colors.chartMoistureLeft : colors.chartMoistureRight;

  const currentValues = history.map((pt) => {
    if (isMoisture) {
      const rawMoisture = isLeft ? pt.leftMoisture : pt.rightMoisture;
      return clampMoisture(rawMoisture);
    }
    return isLeft ? pt.leftTemp : pt.rightTemp;
  });

  const latestReading = currentValues[currentValues.length - 1] ?? 0;

  const chartData = {
    labels,
    datasets: isMoisture
      ? [
          {
            data: currentValues,
            color: () => moistureColor,
            strokeWidth: 2.2,
          },
          // Anclas invisibles para fijar la escala Y estrictamente en 0–100 sin autoescalado
          {
            data: [0],
            withDots: false,
            color: () => 'rgba(0, 0, 0, 0)',
            strokeWidth: 0,
          },
          {
            data: [100],
            withDots: false,
            color: () => 'rgba(0, 0, 0, 0)',
            strokeWidth: 0,
          },
        ]
      : [
          {
            data: currentValues,
            color: () => colors.chartTemp,
            strokeWidth: 2.2,
          },
        ],
    legend: [
      isMoisture
        ? `Humedad ${wingLabel} (%)`
        : `Temperatura ${wingLabel} (°C)`,
    ],
  };

  const activeColor = isMoisture ? moistureColor : colors.chartTemp;
  const chartWidth = Math.max(260, windowWidth - 72);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
      accessible={false}
    >
      {/* Tab Index Superior accesible (48dp mínimo) */}
      <View
        style={[
          styles.wingTabsContainer,
          { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
        ]}
        accessibilityRole="tablist"
      >
        <TouchableOpacity
          style={[
            styles.wingTabBtn,
            isLeft && {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
            },
          ]}
          onPress={() => {
            setSelectedWing('left');
            setSelectedPoint(null);
          }}
          activeOpacity={0.7}
          accessibilityRole="tab"
          accessibilityState={{ selected: isLeft }}
          accessibilityLabel="Ver gráfica del Ala Izquierda"
        >
          <View
            style={[
              styles.tabDot,
              { backgroundColor: isLeft ? colors.chartMoistureLeft : colors.textSecondary },
            ]}
          />
          <Text
            maxFontSizeMultiplier={1.2}
            style={[
              styles.wingTabText,
              {
                color: isLeft ? colors.textPrimary : colors.textSecondary,
                fontWeight: isLeft ? '700' : '500',
              },
            ]}
          >
            Ala Izquierda
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.wingTabBtn,
            !isLeft && {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
            },
          ]}
          onPress={() => {
            setSelectedWing('right');
            setSelectedPoint(null);
          }}
          activeOpacity={0.7}
          accessibilityRole="tab"
          accessibilityState={{ selected: !isLeft }}
          accessibilityLabel="Ver gráfica del Ala Derecha"
        >
          <View
            style={[
              styles.tabDot,
              { backgroundColor: !isLeft ? colors.chartMoistureRight : colors.textSecondary },
            ]}
          />
          <Text
            maxFontSizeMultiplier={1.2}
            style={[
              styles.wingTabText,
              {
                color: !isLeft ? colors.textPrimary : colors.textSecondary,
                fontWeight: !isLeft ? '700' : '500',
              },
            ]}
          >
            Ala Derecha
          </Text>
        </TouchableOpacity>
      </View>

      {/* Cabecera de Gráfica + Conmutador Humedad / Temp */}
      <View style={styles.headerRow}>
        <View style={styles.titleContainer}>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[styles.eyebrow, { color: colors.textSecondary }]}
          >
            HISTORIAL EN TIEMPO REAL
          </Text>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[styles.title, { color: colors.textPrimary }]}
          >
            {wingLabel}
          </Text>
        </View>

        <View
          style={[
            styles.metricSwitchContainer,
            { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
          ]}
          accessibilityRole="radiogroup"
        >
          <TouchableOpacity
            hitSlop={DESIGN_TOKENS.touchTarget.hitSlop}
            style={[
              styles.metricButton,
              isMoisture && { backgroundColor: colors.primary },
            ]}
            onPress={() => {
              setSelectedMetric('MOISTURE');
              setSelectedPoint(null);
            }}
            accessibilityRole="radio"
            accessibilityState={{ checked: isMoisture }}
            accessibilityLabel="Mostrar gráfico de humedad"
          >
            <MaterialCommunityIcons
              name="water-outline"
              size={15}
              color={isMoisture ? '#FFFFFF' : colors.textSecondary}
            />
            <Text
              maxFontSizeMultiplier={1.15}
              style={[
                styles.metricBtnText,
                { color: isMoisture ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              Humedad
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            hitSlop={DESIGN_TOKENS.touchTarget.hitSlop}
            style={[
              styles.metricButton,
              !isMoisture && { backgroundColor: colors.primary },
            ]}
            onPress={() => {
              setSelectedMetric('TEMPERATURE');
              setSelectedPoint(null);
            }}
            accessibilityRole="radio"
            accessibilityState={{ checked: !isMoisture }}
            accessibilityLabel="Mostrar gráfico de temperatura"
          >
            <MaterialCommunityIcons
              name="thermometer"
              size={15}
              color={!isMoisture ? '#FFFFFF' : colors.textSecondary}
            />
            <Text
              maxFontSizeMultiplier={1.15}
              style={[
                styles.metricBtnText,
                {
                  color: !isMoisture ? '#FFFFFF' : colors.textSecondary,
                },
              ]}
            >
              Temp.
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tooltip visible al tocar un punto en la gráfica de humedad */}
      {isMoisture && selectedPoint && (
        <View
          style={[
            styles.tooltipBadge,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: moistureColor,
            },
          ]}
        >
          <Text
            maxFontSizeMultiplier={1.15}
            style={[styles.tooltipText, { color: colors.textPrimary }]}
          >
            {selectedPoint.label} · {Math.round(selectedPoint.value)}%
          </Text>
        </View>
      )}

      {/* Lienzo del Gráfico con descripción para lectores de pantalla */}
      <View
        accessible={true}
        accessibilityRole="image"
        accessibilityLabel={`Gráfica de ${
          isMoisture ? 'humedad' : 'temperatura'
        } para ${wingLabel}. Última lectura: ${
          isMoisture ? `${Math.round(latestReading)}%` : `${latestReading.toFixed(1)} °C`
        }.`}
      >
        {history.length === 0 ? (
          <View
            style={[
              styles.emptyState,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
              },
            ]}
          >
            <MaterialCommunityIcons
              name="access-point-network"
              size={26}
              color={colors.textSecondary}
            />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Esperando telemetría del ESP32...
            </Text>
          </View>
        ) : (
          <LineChart
            data={chartData}
            width={chartWidth}
            height={200}
            fromZero={isMoisture}
            segments={isMoisture ? 4 : undefined}
            yAxisSuffix={isMoisture ? '%' : '°'}
            formatYLabel={(val) =>
              isMoisture ? `${Math.round(Number(val))}` : val
            }
            onDataPointClick={
              isMoisture
                ? ({ value, index }) => {
                    setSelectedPoint({
                      index,
                      value: clampMoisture(value),
                      label: labels[index] ?? '',
                    });
                  }
                : undefined
            }
            renderDotContent={
              isMoisture
                ? ({ x, y, index, indexData }) => (
                    <SvgText
                      key={`moisture-dot-${index}`}
                      x={x}
                      y={y < 24 ? y + 18 : y - 10}
                      fill={colors.textPrimary}
                      fontSize="10"
                      fontWeight="600"
                      textAnchor="middle"
                    >
                      {`${Math.round(clampMoisture(indexData))}%`}
                    </SvgText>
                  )
                : undefined
            }
            chartConfig={{
              backgroundColor: colors.surface,
              backgroundGradientFrom: colors.surface,
              backgroundGradientTo: colors.surface,
              decimalPlaces: isMoisture ? 0 : 1,
              color: () => activeColor,
              labelColor: () => colors.textSecondary,
              propsForDots: {
                r: '4',
                strokeWidth: '2',
                stroke: colors.surface,
              },
              propsForBackgroundLines: {
                stroke: colors.border,
                strokeDasharray: '3',
              },
            }}
            bezier
            style={styles.chart}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: DESIGN_TOKENS.radius.lg,
    padding: DESIGN_TOKENS.spacing.lg,
    borderWidth: 1,
    marginBottom: DESIGN_TOKENS.spacing.md,
  },
  wingTabsContainer: {
    flexDirection: 'row',
    borderRadius: DESIGN_TOKENS.radius.md,
    padding: 4,
    borderWidth: 1,
    marginBottom: DESIGN_TOKENS.spacing.md,
  },
  wingTabBtn: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: DESIGN_TOKENS.radius.sm,
    gap: 8,
  },
  tabDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  wingTabText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
    lineHeight: 18,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: DESIGN_TOKENS.spacing.sm,
  },
  titleContainer: {
    flex: 1,
    minWidth: 140,
  },
  eyebrow: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.9,
    marginBottom: 2,
  },
  title: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
  },
  metricSwitchContainer: {
    flexDirection: 'row',
    borderRadius: DESIGN_TOKENS.radius.sm,
    padding: 3,
    borderWidth: 1,
  },
  metricButton: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    gap: 4,
  },
  metricBtnText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 12,
    fontWeight: '600',
  },
  tooltipBadge: {
    alignSelf: 'flex-end',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: DESIGN_TOKENS.radius.sm,
    borderWidth: 1,
    marginBottom: 4,
  },
  tooltipText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    gap: 8,
  },
  emptyText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 13,
  },
  chart: {
    marginVertical: 4,
    borderRadius: DESIGN_TOKENS.radius.md,
  },
});