import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  COLORS,
} from '../../constants/theme';

export default function ProgressIndicator({
  progress = 0, // 0.0 to 1.0
  color = COLORS.emerald,
  trackColor = COLORS.surfaceSecondary,
  height = 6,
  testID = 'progress-indicator',
  style,
}) {
  // Clamp progress between 0 and 1
  const clampedProgress = Math.min(Math.max(progress, 0), 1);
  const percentWidth = `${Math.round(clampedProgress * 100)}%`;

  return (
    <View
      testID={testID}
      style={[
        styles.track,
        {
          height,
          backgroundColor: trackColor,
          borderRadius: height / 2,
        },
        style,
      ]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clampedProgress * 100) }}
    >
      <View
        style={[
          styles.fill,
          {
            width: percentWidth,
            backgroundColor: color,
            borderRadius: height / 2,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
