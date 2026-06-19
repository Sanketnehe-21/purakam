import React from 'react';
import { SafeAreaView, View, Text, FlatList, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SIZES, SHADOW } from '../../theme';

const earningsData = [
  { key: 'today', label: "Today's Earnings", amount: '₹2,150' },
  { key: 'weekly', label: 'This week', amount: '₹12,450' },
  { key: 'monthly', label: 'This month', amount: '₹42,800' },
  { key: 'total', label: 'Total earnings', amount: '₹1,28,900' },
];

const transactions = [
  { id: '1', title: 'AC repair', amount: '₹1,250', date: 'Jun 18' },
  { id: '2', title: 'Inverter service', amount: '₹950', date: 'Jun 17' },
  { id: '3', title: 'Electrician work', amount: '₹860', date: 'Jun 16' },
];

export default function PartnerEarningsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}> 
      <Text style={styles.header}>Earnings</Text>
      <View style={styles.earningsGrid}>
        {earningsData.map((item) => (
          <View key={item.key} style={styles.earningsCard}>
            <Text style={styles.earningsAmount}>{item.amount}</Text>
            <Text style={styles.earningsLabel}>{item.label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Recent transactions</Text>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.transactionCard}>
            <View>
              <Text style={styles.transactionTitle}>{item.title}</Text>
              <Text style={styles.transactionDate}>{item.date}</Text>
            </View>
            <Text style={styles.transactionAmount}>{item.amount}</Text>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SIZES.padding,
  },
  header: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 18,
  },
  earningsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  earningsCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW,
  },
  earningsAmount: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  earningsLabel: {
    color: COLORS.textSecondary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  transactionDate: {
    color: COLORS.textSecondary,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.accentDark,
  },
  listContent: {
    paddingBottom: 24,
  },
  separator: {
    height: 12,
  },
});