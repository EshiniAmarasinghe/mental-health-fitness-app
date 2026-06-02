import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES } from '../utils/theme';

const SummaryCard = ({ title, value, subtitle, type, iconName }) => {
  const colorScheme = COLORS[type] || COLORS.mood;

  return (
    <View style={styles.card}>
      <View style={[styles.iconContainer, { backgroundColor: colorScheme.light }]}>
        <Ionicons name={iconName} size={SIZES.iconSize} color={colorScheme.icon} />
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.title}>{title}</Text>
      {subtitle && (
        <Text style={[styles.subtitle, { color: colorScheme.text }]}>
          {subtitle}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.cardRadius,
    padding: SIZES.padding,
    width: '48%',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  value: {
    fontSize: SIZES.h2,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  title: {
    fontSize: SIZES.body2,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: SIZES.caption,
    fontWeight: '500',
  }
});

export default SummaryCard;
