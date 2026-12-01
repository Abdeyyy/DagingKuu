import React from 'react';
import { TouchableOpacity, View, Text, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors.js';
import { cardShadow } from '../../constants/shadows.js';

// variant "primary": solid theme-primary background, used for the main action.
// variant "secondary": card background, used for a secondary action or for
// options that are equal in weight (e.g. a list of plant types).
//
// icon: pass a string for an Ionicons name (e.g. "image-outline"), or an
// image source (require('...') / { uri: '...' }) to show a photo/logo instead.
export default function OptionRow({
  icon,
  title,
  subtitle,
  onPress,
  variant = 'secondary',
}) {
  const isPrimary = variant === 'primary';
  const isIconName = typeof icon === 'string';

  return (
    <TouchableOpacity
      style={[styles.row, isPrimary ? styles.rowPrimary : styles.rowSecondary]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View
        style={[
          styles.iconWrap,
          isPrimary ? styles.iconWrapPrimary : styles.iconWrapSecondary,
        ]}
      >
        {isIconName ? (
          <Ionicons
            name={icon}
            size={21}
            color={isPrimary ? COLORS.title1 : COLORS.primary}
          />
        ) : (
          <Image
            source={icon}
            style={styles.iconImage}
            resizeMode="cover"
          />
        )}
      </View>

      <View style={styles.textWrap}>
        <Text style={[styles.title, isPrimary && styles.titlePrimary]}>
          {title}
        </Text>
        <Text style={[styles.subtitle, isPrimary && styles.subtitlePrimary]}>
          {subtitle}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward-outline"
        size={18}
        color={isPrimary ? COLORS.title1 : COLORS.textLight}
        style={isPrimary ? { opacity: 0.8 } : undefined}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    ...cardShadow,
  },
  rowPrimary: {
    backgroundColor: COLORS.primary,
  },
  rowSecondary: {
    backgroundColor: COLORS.card,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden', // clip photo to rounded corner
  },
  iconWrapPrimary: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  iconWrapSecondary: {
    backgroundColor: COLORS.border,
  },
  iconImage: {
    width: '100%',
    height: '100%',
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.title2,
  },
  titlePrimary: {
    color: COLORS.title1,
  },
  subtitle: {
    fontSize: 12.5,
    lineHeight: 17,
    color: COLORS.textLight,
  },
  subtitlePrimary: {
    color: COLORS.title1,
    opacity: 0.85,
  },
});