import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from '../../constants/theme';
import ScreenContainer from '../../components/common/ScreenContainer';
import AppHeader from '../../components/common/AppHeader';
import StatusBadge from '../../components/common/StatusBadge';
import AppButton from '../../components/common/AppButton';
import { MOCK_RECOMMENDATIONS } from '../../data/mockData';

const CATEGORIES = ['All', 'High Impact', 'Water Conservation', 'Weather Adaptive', 'Thermal Load'];

export default function RecommendationsScreen({ navigation }) {
  const [recommendations, setRecommendations] = useState(MOCK_RECOMMENDATIONS);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const handleApply = (id, title) => {
    setRecommendations((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, applied: !item.applied } : item
      )
    );
    Alert.alert('Setting Updated', `Recommendation applied: "${title}"`);
  };

  const filtered = recommendations.filter((item) => {
    if (selectedCategory === 'All') return true;
    return item.category === selectedCategory;
  });

  return (
    <ScreenContainer>
      <AppHeader
        title="Recommendations"
        subtitle="Actionable Smart-Home Conservation"
        badgeText="SMART ADVICE"
        onBack={() => navigation.goBack()}
      />

      {/* Category Filter Pills */}
      <View style={styles.catRow}>
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.catPill,
                isSelected && styles.catPillActive,
              ]}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.catText,
                  isSelected && styles.catTextActive,
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Recommendations Cards */}
      <View style={styles.list}>
        {filtered.map((item) => (
          <View key={item.id} style={[styles.recCard, SHADOWS.card]}>
            <View style={styles.cardTopRow}>
              <StatusBadge label={item.category} variant="success" size="sm" />
              {item.applied && (
                <View style={styles.appliedBadge}>
                  <Ionicons name="checkmark-circle" size={13} color={COLORS.emerald} />
                  <Text style={styles.appliedText}>Active Policy</Text>
                </View>
              )}
            </View>

            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>

            <View style={styles.savingsBox}>
              <Ionicons name="sparkles" size={14} color={COLORS.emerald} />
              <Text style={styles.savingsText}>{item.savings}</Text>
            </View>

            <View style={styles.actionRow}>
              <AppButton
                title={item.applied ? 'Revert Setting' : item.actionText}
                icon={item.applied ? 'refresh-outline' : 'checkmark-outline'}
                variant={item.applied ? 'outline' : 'primary'}
                size="sm"
                onPress={() => handleApply(item.id, item.title)}
              />
            </View>
          </View>
        ))}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  catRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.md,
  },
  catPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  catPillActive: {
    backgroundColor: COLORS.forestPrimary,
    borderColor: COLORS.forestPrimary,
  },
  catText: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
  },
  catTextActive: {
    color: COLORS.textInverse,
  },
  list: {
    gap: 12,
    marginBottom: SPACING.xxl,
  },
  recCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  appliedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.emeraldLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
    gap: 4,
  },
  appliedText: {
    fontSize: 10,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestMid,
  },
  title: {
    fontSize: TYPOGRAPHY.sizes.md + 1,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  description: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textTertiary,
    lineHeight: 20,
    marginBottom: 10,
  },
  savingsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.emeraldLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.md,
    gap: 6,
    marginBottom: 12,
  },
  savingsText: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestMid,
  },
  actionRow: {
    alignItems: 'flex-start',
  },
});
