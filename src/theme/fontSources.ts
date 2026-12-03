import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { SpaceGrotesk_500Medium } from '@expo-google-fonts/space-grotesk/500Medium';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';

import { fonts } from './fonts';

/** Font files to load at startup, keyed by the family names in `fonts`. */
export const fontSources = {
  [fonts.heading.medium]: SpaceGrotesk_500Medium,
  [fonts.heading.bold]: SpaceGrotesk_700Bold,
  [fonts.body.regular]: Inter_400Regular,
  [fonts.body.medium]: Inter_500Medium,
  [fonts.body.semibold]: Inter_600SemiBold,
};
