import { StyleSheet, View } from 'react-native'
import { colors, radius, spacing } from '../theme'

function SkeletonCard() {
  return (
    <View style={styles.card}>
      <View style={styles.media} />
      <View style={styles.body}>
        <View style={[styles.line, { width: '40%', height: 7 }]} />
        <View style={[styles.line, { width: '90%', height: 13 }]} />
        <View style={[styles.line, { width: '70%', height: 10 }]} />
        <View style={styles.footer}>
          <View style={[styles.line, { width: '45%', height: 13 }]} />
          <View style={styles.circle} />
        </View>
      </View>
    </View>
  )
}

export default function ProductSkeletonGrid({ count = 4 }) {
  return (
    <View style={styles.grid}>
      <View style={styles.row}>
        {Array.from({ length: Math.min(count, 2) }).map((_, index) => (
          <SkeletonCard key={`a-${index}`} />
        ))}
      </View>
      <View style={styles.row}>
        {Array.from({ length: Math.max(0, count - 2) }).map((_, index) => (
          <SkeletonCard key={`b-${index}`} />
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  grid: { gap: spacing.md, paddingTop: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  media: { height: 132, backgroundColor: colors.surfaceAlt },
  body: { padding: spacing.md, gap: 8 },
  line: {
    backgroundColor: '#e9e5f0',
    borderRadius: radius.pill,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  circle: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: '#e9e5f0',
  },
})
