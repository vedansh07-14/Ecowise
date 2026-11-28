import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  FlatList,
} from 'react-native';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
} from '../../constants/theme';
import ScreenContainer from '../../components/common/ScreenContainer';
import AppHeader from '../../components/common/AppHeader';
import ApplianceCard from '../../components/common/ApplianceCard';
import EmptyState from '../../components/common/EmptyState';
import { useAppliances } from '../../context/ApplianceContext';

const FILTERS = ['All', 'Cooling', 'Kitchen', 'Laundry', 'Heating'];

export default function ApplianceListScreen({ navigation }) {
  const [selectedFilter, setSelectedFilter] = useState('All');
  const { appliances, toggleAppliancePower, setLastOpened, refreshAppliances, loading } = useAppliances();

  const handleTogglePower = (val, targetAppliance) => {
    toggleAppliancePower(targetAppliance.id, val);
  };

  const handleAppliancePress = (appliance) => {
    setLastOpened(appliance.id);
    navigation.navigate('ApplianceDetails', { applianceId: appliance.id });
  };

  const filteredAppliances = appliances.filter((item) => {
    if (selectedFilter === 'All') return true;
    if (selectedFilter === 'Cooling')
      return item.category === 'air_conditioner' || item.category === 'desert_cooler';
    if (selectedFilter === 'Kitchen')
      return item.category === 'refrigerator' || item.category === 'ro_purifier';
    if (selectedFilter === 'Laundry')
      return item.category === 'washing_machine';
    if (selectedFilter === 'Heating')
      return item.category === 'water_heater';
    return true;
  });

  return (
    <ScreenContainer scrollable={false}>
      {/* Screen Header */}
      <AppHeader
        title="Appliance Inventory"
        subtitle={`${appliances.length} Universal Smart Appliances`}
        badgeText="FLEET MANAGEMENT"
        rightIcon="add"
        onRightAction={() => navigation.navigate('AddAppliance')}
      />

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        {FILTERS.map((cat) => {
          const isSelected = selectedFilter === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => setSelectedFilter(cat)}
              style={[
                styles.filterPill,
                isSelected ? styles.filterPillActive : styles.filterPillInactive,
              ]}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.filterText,
                  isSelected ? styles.filterTextActive : styles.filterTextInactive,
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Native FlatList Collection */}
      <FlatList
        data={filteredAppliances}
        keyExtractor={(item) => item.id}
        refreshing={loading}
        onRefresh={refreshAppliances}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <ApplianceCard
            appliance={item}
            onTogglePower={handleTogglePower}
            onPress={handleAppliancePress}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="cube-outline"
            title={`No ${selectedFilter} Appliances`}
            description="You haven't configured any appliances in this category yet."
            actionLabel="Add Appliance"
            onActionPress={() => navigation.navigate('AddAppliance')}
          />
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.full,
  },
  filterPillActive: {
    backgroundColor: COLORS.forestPrimary,
  },
  filterPillInactive: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  filterText: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  filterTextActive: {
    color: COLORS.textInverse,
  },
  filterTextInactive: {
    color: COLORS.textSecondary,
  },
  listContent: {
    paddingBottom: 32,
  },
});
