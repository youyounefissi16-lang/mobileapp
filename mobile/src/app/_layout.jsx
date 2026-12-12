import { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
import { Provider } from 'react-redux'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { store } from '../store'
import { restoreSession } from '../store/authSlice'
import { hydrateCart } from '../store/cartSlice'
import { loadApiBaseUrl } from '../config/api'
import { colors, radius, spacing } from '../theme'

export default function RootLayout() {
  return (
    <Provider store={store}>
      <RootNavigator />
    </Provider>
  )
}

function RootNavigator() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      await loadApiBaseUrl()
      await Promise.all([store.dispatch(restoreSession()), store.dispatch(hydrateCart())])
      if (mounted) setReady(true)
    })()
    return () => {
      mounted = false
    }
  }, [])

  if (!ready) {
    return (
      <View style={styles.loading}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>W</Text>
        </View>
        <ActivityIndicator size="small" color={colors.accent} />
        <Text style={styles.loadingText}>Opening WebMarket…</Text>
      </View>
    )
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '800' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="product/[id]"
          options={{ title: 'Product details', headerBackTitle: 'Shop' }}
        />
        <Stack.Screen
          name="product-form"
          options={{ title: 'Product', presentation: 'modal' }}
        />
        <Stack.Screen name="login" options={{ title: 'Sign in' }} />
        <Stack.Screen name="register" options={{ title: 'Create account' }} />
        <Stack.Screen name="+not-found" options={{ title: 'Not found' }} />
      </Stack>
    </>
  )
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    gap: spacing.md,
  },
  logo: {
    width: 74,
    height: 74,
    borderRadius: radius.xl,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  logoText: {
    color: colors.white,
    fontSize: 36,
    fontWeight: '900',
  },
  loadingText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '600',
  },
})
