import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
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
import AppButton from '../../components/common/AppButton';
import auditStorage from '../../services/storage/auditStorage';

const AUDIT_QUESTIONS = [
  {
    id: 'q1',
    category: 'Cooling & AC',
    question: 'What is your typical Air Conditioner temperature setpoint?',
    options: [
      { text: '24°C or higher (Recommended by BEE)', points: 25 },
      { text: '21°C to 23°C (Moderate load)', points: 15 },
      { text: '18°C to 20°C (High continuous compressor drain)', points: 5 },
    ],
  },
  {
    id: 'q2',
    category: 'Evaporative Cooling',
    question: 'How do you operate your Desert Air Cooler?',
    options: [
      { text: 'Only when outdoor relative humidity is below 65%', points: 20 },
      { text: 'Continuously throughout monsoon and humid periods', points: 5 },
      { text: 'I do not use an evaporative cooler', points: 20 },
    ],
  },
  {
    id: 'q3',
    category: 'Water & Laundry',
    question: 'What water temperature do you use for washing machine cycles?',
    options: [
      { text: 'Cold water (30°C or tap temperature)', points: 20 },
      { text: 'Warm / Hot water (40°C to 60°C heated cycle)', points: 8 },
    ],
  },
  {
    id: 'q4',
    category: 'Maintenance Hygiene',
    question: 'When were your AC filters and refrigerator condenser coils last cleaned?',
    options: [
      { text: 'Within the last 30 to 60 days', points: 20 },
      { text: 'More than 6 months ago or not sure', points: 5 },
    ],
  },
  {
    id: 'q5',
    category: 'Phantom Standby Power',
    question: 'Do you switch off entertainment and kitchen appliances at the socket?',
    options: [
      { text: 'Yes, always eliminate standby vampire load', points: 15 },
      { text: 'No, left on standby 24/7 with active LEDs', points: 5 },
    ],
  },
];

export default function ResourceAuditScreen({ navigation }) {
  const [selectedAnswers, setSelectedAnswers] = useState({
    q1: 0,
    q2: 0,
    q3: 0,
    q4: 0,
    q5: 0,
  });

  const handleSelect = (qId, optionIndex) => {
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIndex }));
  };

  const handleCalculate = async () => {
    let totalScore = 0;
    AUDIT_QUESTIONS.forEach((q) => {
      const chosenIndex = selectedAnswers[q.id] || 0;
      totalScore += q.options[chosenIndex].points;
    });

    let grade = 'A';
    if (totalScore >= 85) grade = 'A+';
    else if (totalScore >= 75) grade = 'A';
    else if (totalScore >= 60) grade = 'B';
    else grade = 'C';

    try {
      await auditStorage.saveAuditRecord({
        score: totalScore,
        grade,
        status: 'completed',
        recommendations: [
          'Maintain AC at 24°C BEE baseline',
          'Use cold wash cycles on laundry equipment',
          'Eliminate phantom standby drain',
        ],
      });
    } catch (e) {
      console.warn('Could not save audit record to storage:', e);
    }

    navigation.navigate('AuditResults', {
      score: totalScore,
      grade,
      date: new Date().toLocaleDateString(),
    });
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Smart Resource Audit"
        subtitle="5-Pillar Sustainability Diagnostic"
        badgeText="HOME AUDIT"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.introCard}>
        <Ionicons name="shield-checkmark" size={24} color={COLORS.emeraldVibrant} />
        <Text style={styles.introText}>
          Answer these 5 baseline questions to compute your home efficiency grade,
          pinpoint energy leaks, and unlock potential monthly savings.
        </Text>
      </View>

      {AUDIT_QUESTIONS.map((q, qIndex) => (
        <View key={q.id} style={[styles.questionCard, SHADOWS.card]}>
          <View style={styles.qHeader}>
            <Text style={styles.qCategory}>{q.category}</Text>
            <Text style={styles.qNumber}>Question {qIndex + 1} of 5</Text>
          </View>
          <Text style={styles.qTitle}>{q.question}</Text>

          <View style={styles.optionsList}>
            {q.options.map((opt, optIndex) => {
              const isSelected = selectedAnswers[q.id] === optIndex;
              return (
                <Pressable
                  key={opt.text}
                  onPress={() => handleSelect(q.id, optIndex)}
                  style={[
                    styles.optionItem,
                    isSelected && styles.optionItemActive,
                  ]}
                >
                  <View
                    style={[
                      styles.radioCircle,
                      isSelected && styles.radioCircleActive,
                    ]}
                  >
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                  <Text
                    style={[
                      styles.optionText,
                      isSelected && styles.optionTextActive,
                    ]}
                  >
                    {opt.text}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}

      <View style={styles.submitWrapper}>
        <AppButton
          title="Compute Efficiency Score"
          icon="analytics-outline"
          variant="primary"
          size="lg"
          onPress={handleCalculate}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  introCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardBg,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: 12,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  introText: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    color: COLORS.textSecondary,
    lineHeight: 18,
    flex: 1,
  },
  questionCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  qHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  qCategory: {
    fontSize: 10,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestMid,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  qNumber: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  qTitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
    lineHeight: 21,
  },
  optionsList: {
    gap: 8,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.canvas,
    padding: 12,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.borderSubtle,
    gap: 10,
  },
  optionItemActive: {
    borderColor: COLORS.emeraldVibrant,
    backgroundColor: COLORS.emeraldLight,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleActive: {
    borderColor: COLORS.emeraldVibrant,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.emeraldVibrant,
  },
  optionText: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    color: COLORS.textSecondary,
    flex: 1,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  optionTextActive: {
    color: COLORS.forestDeep,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  submitWrapper: {
    marginTop: SPACING.md,
    marginBottom: SPACING.xxl,
  },
});
