import { colors } from './colors';
import { fontSize, fonts } from './fonts';
import { controlHeight, radius, spacing } from './spacing';

const kebab = (key: string) => key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

const px = <K extends string | number>(scale: Record<K, number>) =>
  Object.fromEntries(Object.entries(scale).map(([key, value]) => [key, `${value}px`])) as Record<
    K,
    string
  >;

/**
 * Tailwind theme built only from the tokens in src/theme. It replaces Tailwind's
 * defaults, so classes like `bg-red-500` do not exist and every class maps to a token.
 * Color names become kebab-case: `textMuted` is used as `text-text-muted`.
 */
export const tailwindTheme = {
  colors: {
    transparent: 'transparent',
    ...Object.fromEntries(Object.entries(colors).map(([key, value]) => [kebab(key), value])),
  },
  spacing: px(spacing),
  borderRadius: { none: '0px', ...px(radius) },
  fontSize: px(fontSize),
  fontFamily: {
    'heading-medium': [fonts.heading.medium],
    'heading-bold': [fonts.heading.bold],
    'body-regular': [fonts.body.regular],
    'body-medium': [fonts.body.medium],
    'body-semibold': [fonts.body.semibold],
  },
  extend: {
    height: px(controlHeight),
  },
};
