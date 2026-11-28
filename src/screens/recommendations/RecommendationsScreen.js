import React, { useState, useEffect, useMemo } from 'react';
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
import { useAppliances } from '../../context/ApplianceContext';
import { generateAuditRecommendations } from '../../services/audit/recommendationRules';
import auditStorage from '../../services/storage/auditStorage';
import { MOCK_RECOMMENDATIONS } from '../../data/mockData';

const CATEGORIES = ['All', 'High Impact', 'Water Conservation', 'Weather Adaptive', 'Thermal Load'];

export default function RecommendationsScreen({ navigation }) {
  const { appliances } = useAppliances();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cachedWeather, setCachedWeather] = useState(null);
  const [appliedPolicies, setAppliedPolicies] = useState({});

  useEffect(() => {
    async function loadWeather() {
      const weather = await auditStorage.getCachedWeather();
      setCachedWeather(weather);
    }
    loadWeather();
  }, []);

  // Generate dynamic recommendations targeted directly at connected appliances
  const dynamicRecommendations = useMemo(() => {
    const list = [];

    appliances.forEach((app) => {
      const appRecs = generateAuditRecommendations(app, cachedWeather);
      appRecs.forEach((rec, idx) => {
        list.push({
          id: `rec_${app.id}_${idx}`,
          applianceId: app.id,
          applianceName: app.name,
          applianceBrand: app.brand,
          category: rec.category === 'air_conditioner'
            ? 'High Impact'
            : rec.category === 'desert_cooler' || rec.category === 'water_purifier'
            ? 'Water Conservation'
            : 'Thermal Load',
          title: rec.title,
          description: rec.advice,
          savings: rec.savings || 'Up to 24% resource savings',
          priority: rec.priority || 'high',
        });
      });
    });

    // If fleet is empty or small, supplement with standard conservation guidelines
    if (list.length === 0) {
      return MOCK_RECOMMENDATIONS;
    }

    return list;
  }, [appliances, cachedWeather]);

  const handleApply = (id, title) => {
    setAppliedPolicies((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
    const isNowApplied = !appliedPolicies[id];
    Alert.alert(
      isNowApplied ? 'Policy Activated' : 'Policy Reverted',
      `"${title}" is ${isNowApplied ? 'now active across your smart home.' : 'reverted.'}`
    );
  };

  const filtered = dynamicRecommendations.filter((item) => {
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
        {filtered.map((item) => {
          const isApplied = Boolean(appliedPolicies[item.id]);

          return (
            <View key={item.id} style={[styles.recCard, SHADOWS.card]}>
              <View style={styles.cardTopRow}>
                <View style={styles.badgeGroup}>
                  <StatusBadge label={item.category} variant="success" size="sm" />
                  {item.applianceName && (
                    <StatusBadge
                      label={item.applianceName.split(' ')[0]}
                      variant="info"
                      size="sm"
                    />
                  )}
                </View>

                {isApplied && (
                  <View style={styles.appliedBadge}>
                    <Ionicons name="checkmark-circle" size={13} color={COLORS.emerald} />
                    <Text style={styles.appliedText}>Active Policy</Text>
                  </View>
                )}
              </View>

              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.description}>{item.description}</Text>

              {/* Linked Appliance Attribution */}
              {item.applianceName && (
                <View style={styles.applianceContextRow}>
                  <Ionicons name="link-outline" size={13} color={COLORS.forestMid} />
                  <Text style={styles.applianceContextText}>
                    Applies to: {item.applianceName} ({item.applianceBrand})
                  </Text>
                </View>
              )}

              <View style={styles.savingsBox}>
                <Ionicons name="sparkles" size={14} color={COLORS.emerald} />
                <Text style={styles.savingsText}>{item.savings}</Text>
              </View>

              <View style={styles.actionRow}>
                <View style={styles.btnWrapper}>
                  <AppButton
                    title={isApplied ? 'Revert Setting' : 'Apply Policy'}
                    icon={isApplied ? 'refresh-outline' : 'checkmark-outline'}
                    variant={isApplied ? 'outline' : 'primary'}
                    size="sm"
                    onPress={() => handleApply(item.id, item.title)}
                  />
                </View>

                {item.applianceId && (
                  <View style={styles.btnWrapper}>
                    <AppButton
                      title="Inspect Appliance"
                      icon="speedometer-outline"
                      variant="ghost"
                      size="sm"
                      onPress={() =>
                        navigation.navigate('ApplianceDetails', {
                          applianceId: item.applianceId,
                        })
                      }
                    />
                  </View>
                )}
              </View>
            </View>
          );
        })}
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
  badgeGroup: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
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
    marginBottom: 8,
  },
  applianceContextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  applianceContextText: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.forestMid,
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
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  btnWrapper: {
    flexShrink: 1,
  },
});
