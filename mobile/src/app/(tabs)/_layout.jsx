import Ionicons from '@expo/vector-icons/Ionicons'
import { router, Tabs } from 'expo-router'
import { useSelector } from 'react-redux'
import { Pressable } from 'react-native'
import { selectCartCount } from '../../store/cartSlice'
import { colors } from '../../theme'

function icon(name) {
  function TabIcon({ color, size, focused }) {
    return <Ionicons name={focused ? name : `${name}-outline`} size={size} color={color} />
  }
  TabIcon.displayName = `TabIcon(${name})`
  return TabIcon
}

export default function TabsLayout() {
  const cartCount = useSelector(selectCartCount)
  const token = useSelector((state) => state.auth.token)

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '800' },
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingTop: 5,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '700', letterSpacing: 0.2 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Shop',
          headerTitle: 'WebMarket',
          tabBarIcon: icon('storefront'),
          headerRight: token
            ? () => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Add a new product"
                  onPress={() => router.push('/product-form')}
                  hitSlop={10}
                  style={{ marginRight: 16 }}
                >
                  <Ionicons name="add-circle" size={28} color={colors.accent} />
                </Pressable>
              )
            : undefined,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          headerTitle: 'Your cart',
          tabBarBadge: cartCount > 0 ? Math.min(cartCount, 99) : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.accent,
            color: colors.white,
            fontSize: 9,
            fontWeight: '800',
          },
          tabBarIcon: icon('bag-handle'),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          headerTitle: 'Account',
          tabBarIcon: icon('person-circle'),
        }}
      />
    </Tabs>
  )
}
