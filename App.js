import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');

  const handleActionPress = (title) => {
    Alert.alert(
      'EcoWise Ready',
      `${title} will be available in the upcoming phases. System architecture and runtime verified.`,
      [{ text: 'OK' }]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Hero Section */}
        <View style={styles.header}>
          <View style={styles.badgeContainer}>
            <Ionicons name="leaf" size={16} color="#4CAF50" />
            <Text style={styles.badgeText}>SMART RESOURCE CONSERVATION</Text>
          </View>
          <Text style={styles.appTitle}>EcoWise</Text>
          <Text style={styles.subtitle}>
            Intelligent Energy & Water Management for Home Appliances
          </Text>
        </View>

        {/* Quick Resource Summary Cards */}
        <View style={styles.cardRow}>
          <View style={[styles.metricCard, styles.energyCard]}>
            <View style={styles.metricHeader}>
              <Ionicons name="flash" size={22} color="#FFB300" />
              <Text style={styles.metricLabel}>Energy Saved</Text>
            </View>
            <Text style={styles.metricValue}>18.4 kWh</Text>
            <Text style={styles.metricSubtext}>Today • ₹156.40 saved</Text>
          </View>

          <View style={[styles.metricCard, styles.waterCard]}>
            <View style={styles.metricHeader}>
              <Ionicons name="water" size={22} color="#0288D1" />
              <Text style={styles.metricLabel}>Water Saved</Text>
            </View>
            <Text style={styles.metricValue}>142 L</Text>
            <Text style={styles.metricSubtext}>Today • 4 washing cycles</Text>
          </View>
        </View>

        {/* Status / Welcome Card */}
        <View style={styles.welcomeCard}>
          <View style={styles.statusHeader}>
            <View style={styles.statusDot} />
            <Text style={styles.statusTitle}>Universal Appliance Engine Active</Text>
          </View>
          <Text style={styles.welcomeDescription}>
            Phase 1 Expo environment initialized successfully. Multi-brand universal
            catalog, storage persistence, and native navigation runtime are configured.
          </Text>

          {/* Supported Categories Pills */}
          <View style={styles.pillsContainer}>
            {['ACs', 'Refrigerators', 'Washing Machines', 'Desert Coolers', 'Geysers', 'Dishwashers'].map((item) => (
              <View key={item} style={styles.pill}>
                <Text style={styles.pillText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Interactive Action Buttons */}
        <View style={styles.actionsContainer}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => handleActionPress('System Audit')}
          >
            <Ionicons name="shield-checkmark" size={18} color="#FFFFFF" />
            <Text style={styles.primaryButtonText}>Run Smart Resource Audit</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => handleActionPress('Appliance Catalog')}
          >
            <Ionicons name="grid-outline" size={18} color="#2E7D32" />
            <Text style={styles.secondaryButtonText}>Browse Appliance Catalog</Text>
          </Pressable>
        </View>

        {/* Footer info */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            EcoWise v1.0.0 • Pure JavaScript & JSX • Managed Expo Workflow
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A1E11',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 24,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1B3B22',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    marginBottom: 12,
  },
  badgeText: {
    color: '#81C784',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 6,
    letterSpacing: 0.5,
  },
  appTitle: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#A5D6A7',
    marginTop: 6,
    lineHeight: 22,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 12,
  },
  metricCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  energyCard: {
    backgroundColor: '#162D1C',
    borderColor: '#2E7D32',
  },
  waterCard: {
    backgroundColor: '#0F2B36',
    borderColor: '#0288D1',
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#E0E0E0',
  },
  metricValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  metricSubtext: {
    fontSize: 11,
    color: '#9E9E9E',
  },
  welcomeCard: {
    backgroundColor: '#14291A',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#1E4627',
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    marginRight: 8,
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#81C784',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  welcomeDescription: {
    fontSize: 14,
    color: '#C8E6C9',
    lineHeight: 21,
    marginBottom: 16,
  },
  pillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    backgroundColor: '#1B3B22',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2E7D32',
  },
  pillText: {
    color: '#E8F5E9',
    fontSize: 12,
    fontWeight: '600',
  },
  actionsContainer: {
    gap: 12,
    marginBottom: 32,
  },
  primaryButton: {
    backgroundColor: '#2E7D32',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#162D1C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2E7D32',
    gap: 8,
  },
  secondaryButtonText: {
    color: '#81C784',
    fontSize: 15,
    fontWeight: '700',
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  footerText: {
    fontSize: 11,
    color: '#4E7254',
    textAlign: 'center',
  },
});
