import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const BRAND_TAGLINE = 'Walks, health, and everyday moments.';

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  onBackPress?: () => void;
  backLabel?: string;
  /** Optional icon + handler rendered in the top-right corner (e.g. gear/settings). */
  rightAction?: { label: string; onPress: () => void };
};

export function AppHeader({
  title,
  subtitle,
  onBackPress,
  backLabel = 'Back',
  rightAction,
}: AppHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        {onBackPress ? (
          <TouchableOpacity style={styles.sideButton} onPress={onBackPress} activeOpacity={0.8}>
            <Text style={styles.sideButtonText}>{backLabel}</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.sidePlaceholder} />
        )}
        <View style={styles.titleColumn}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.tagline}>{BRAND_TAGLINE}</Text>
        </View>
        {rightAction ? (
          <TouchableOpacity
            style={styles.sideButton}
            onPress={rightAction.onPress}
            activeOpacity={0.8}
            accessibilityLabel={rightAction.label}
            accessibilityRole="button"
          >
            <Text style={styles.sideButtonText}>{rightAction.label}</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.sidePlaceholder} />
        )}
      </View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export default AppHeader;

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sideButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: '#FFF9F0',
    minWidth: 44,
    alignItems: 'center',
  },
  sideButtonText: {
    color: '#1A1F3A',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Nunito',
  },
  sidePlaceholder: {
    minWidth: 44,
  },
  titleColumn: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
    color: '#1A1F3A',
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Fredoka One',
  },
  tagline: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 12,
    color: '#AFAFAF',
    textAlign: 'center',
    marginTop: 4,
    letterSpacing: 0.2,
  },
  subtitle: {
    marginTop: 8,
    textAlign: 'center',
    color: '#5C5C5C',
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
  },
});
