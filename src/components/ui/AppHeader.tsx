import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  onBackPress?: () => void;
  backLabel?: string;
};

export function AppHeader({ title, subtitle, onBackPress, backLabel = 'Back' }: AppHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        {onBackPress ? (
          <TouchableOpacity style={styles.backButton} onPress={onBackPress} activeOpacity={0.8}>
            <Text style={styles.backButtonText}>{backLabel}</Text>
          </TouchableOpacity>
        ) : (
          <View />
        )}
        <Text style={styles.title}>{title}</Text>
        <View />
      </View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export default AppHeader;

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
  },
  backButtonText: {
    color: '#0f172a',
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    flexShrink: 1,
    textAlign: 'center',
    color: '#0f172a',
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 6,
    textAlign: 'center',
    color: '#64748b',
    fontSize: 14,
  },
});
