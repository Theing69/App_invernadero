// src/components/AlarmWheelPicker.tsx
import React, { useRef, ComponentRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { ThemeColors } from '../types/iot.types';
import { DESIGN_TOKENS } from '../theme/palette';

interface AlarmWheelPickerProps {
  hours: number;
  minutes: number;
  seconds: number;
  colors: ThemeColors;
  onChange: (hours: number, minutes: number, seconds: number) => void;
}

type ScrollViewRef = ComponentRef<typeof ScrollView>;

const ITEM_HEIGHT = 44;
const VISIBLE_ITEMS = 3;
const PICKER_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, i) => i);
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, i) => i);
const SECOND_OPTIONS = Array.from({ length: 60 }, (_, i) => i);

export const AlarmWheelPicker: React.FC<AlarmWheelPickerProps> = ({
  hours,
  minutes,
  seconds,
  colors,
  onChange,
}) => {
  const hourScrollRef = useRef<ScrollViewRef>(null);
  const minScrollRef = useRef<ScrollViewRef>(null);
  const secScrollRef = useRef<ScrollViewRef>(null);

  const handleScrollEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>,
    type: 'hour' | 'min' | 'sec'
  ) => {
    const offsetY = e.nativeEvent.contentOffset.y;
    const maxIndex = type === 'hour' ? 23 : 59;
    const index = Math.min(maxIndex, Math.max(0, Math.round(offsetY / ITEM_HEIGHT)));

    if (type === 'hour') {
      onChange(index, minutes, seconds);
    } else if (type === 'min') {
      onChange(hours, index, seconds);
    } else {
      onChange(hours, minutes, index);
    }
  };

  const selectValueByTap = (val: number, type: 'hour' | 'min' | 'sec') => {
    if (type === 'hour') {
      hourScrollRef.current?.scrollTo({ y: val * ITEM_HEIGHT, animated: true });
      onChange(val, minutes, seconds);
    } else if (type === 'min') {
      minScrollRef.current?.scrollTo({ y: val * ITEM_HEIGHT, animated: true });
      onChange(hours, val, seconds);
    } else {
      secScrollRef.current?.scrollTo({ y: val * ITEM_HEIGHT, animated: true });
      onChange(hours, minutes, val);
    }
  };

  const renderColumn = (
    options: number[],
    selectedValue: number,
    type: 'hour' | 'min' | 'sec',
    scrollRef: React.RefObject<ScrollViewRef | null>,
    unitLabel: string
  ) => (
    <View
      style={styles.columnWrapper}
      accessible={true}
      accessibilityRole="adjustable"
      accessibilityLabel={`Selector de ${unitLabel}, valor actual ${selectedValue}`}
      accessibilityHint="Desliza verticalmente o toca un número para ajustar el tiempo"
    >
      <Text
        style={[styles.columnHeader, { color: colors.textSecondary }]}
        maxFontSizeMultiplier={1.2}
      >
        {unitLabel}
      </Text>
      <View
        style={[
          styles.wheelContainer,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View
          pointerEvents="none"
          style={[
            styles.selectionHighlight,
            {
              backgroundColor: `${colors.primary}18`,
              borderColor: `${colors.primary}55`,
            },
          ]}
        />

        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          nestedScrollEnabled={true}
          contentOffset={{ x: 0, y: selectedValue * ITEM_HEIGHT }}
          contentContainerStyle={{
            paddingVertical: ITEM_HEIGHT,
          }}
          onMomentumScrollEnd={(e) => handleScrollEnd(e, type)}
          onScrollEndDrag={(e) => handleScrollEnd(e, type)}
        >
          {options.map((val) => {
            const isSelected = val === selectedValue;
            return (
              <TouchableOpacity
                key={val}
                activeOpacity={0.6}
                onPress={() => selectValueByTap(val, type)}
                style={styles.wheelItem}
                accessibilityRole="button"
                accessibilityLabel={`${val} ${unitLabel}`}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[
                    styles.wheelItemText,
                    {
                      color: isSelected ? colors.textPrimary : colors.textSecondary,
                      fontWeight: isSelected ? '700' : '400',
                      fontSize: isSelected ? 20 : 15,
                      opacity: isSelected ? 1 : 0.45,
                    },
                  ]}
                >
                  {val.toString().padStart(2, '0')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );

  return (
    <View
      style={[
        styles.pickerContainer,
        { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
      ]}
    >
      {renderColumn(HOUR_OPTIONS, hours, 'hour', hourScrollRef, 'HORAS')}
      <Text style={[styles.colon, { color: colors.textSecondary }]}>:</Text>
      {renderColumn(MINUTE_OPTIONS, minutes, 'min', minScrollRef, 'MINUTOS')}
      <Text style={[styles.colon, { color: colors.textSecondary }]}>:</Text>
      {renderColumn(SECOND_OPTIONS, seconds, 'sec', secScrollRef, 'SEGUNDOS')}
    </View>
  );
};

const styles = StyleSheet.create({
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: DESIGN_TOKENS.radius.md,
    borderWidth: 1,
    gap: 8,
  },
  columnWrapper: {
    alignItems: 'center',
    flex: 1,
  },
  columnHeader: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  wheelContainer: {
    height: PICKER_HEIGHT,
    width: '100%',
    borderRadius: DESIGN_TOKENS.radius.sm,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  selectionHighlight: {
    position: 'absolute',
    top: ITEM_HEIGHT,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    zIndex: 1,
  },
  wheelItem: {
    height: ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wheelItemText: {
    fontFamily: DESIGN_TOKENS.fontFamily,
    textAlign: 'center',
  },
  colon: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 18,
  },
});