import { useState } from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { radius } from '../theme'

export default function ProductImage({
  product,
  style,
  emojiSize = 64,
  borderRadius = radius.lg,
}) {
  // Remember which URL failed instead of resetting state in an effect, so a
  // different image URL on the same screen is retried automatically.
  const [failedUrl, setFailedUrl] = useState(null)
  const imageUrl = product?.imageUrl

  const gradient = product?.gradient ?? ['#ece9f3', '#f7f5fb']
  const showImage = Boolean(imageUrl) && failedUrl !== imageUrl

  return (
    <View
      style={[
        styles.wrapper,
        { borderRadius },
        { backgroundColor: gradient[0] ?? '#ece9f3' },
        style,
      ]}
    >
      <LinearGradient
        colors={[gradient[0] ?? '#ece9f3', gradient[1] ?? '#f7f5fb']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {showImage ? (
        <Image
          source={{ uri: imageUrl }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          onError={() => setFailedUrl(imageUrl)}
          accessible
          accessibilityLabel={product?.name}
        />
      ) : (
        <Text style={{ fontSize: emojiSize }} accessible={false}>
          {product?.emoji ?? '📦'}
        </Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
})
