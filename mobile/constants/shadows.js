import { COLORS } from './colors';

// Soft shadow used on cards and the header — replaces hairline borders.
export const cardShadow = {
  shadowColor: COLORS.shadow,
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.14,
  shadowRadius: 12,
  elevation: 3,
};

// Slightly stronger shadow used on the outer screen container.
export const liftShadow = {
  shadowColor: COLORS.shadow,
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.18,
  shadowRadius: 20,
  elevation: 6,
};