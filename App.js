import { Ionicons } from '@expo/vector-icons'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { DarkTheme, NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { Loading } from './src/components/ui'
import { AuthProvider, useAuth } from './src/context/AuthContext'
import { CartProvider, useCart } from './src/context/CartContext'
import { ProductsProvider } from './src/context/ProductsContext'
import AccountScreen from './src/screens/AccountScreen'
import CartScreen from './src/screens/CartScreen'
import LoginScreen from './src/screens/LoginScreen'
import ProductDetailsScreen from './src/screens/ProductDetailsScreen'
import ProductFormScreen from './src/screens/ProductFormScreen'
import ProductsScreen from './src/screens/ProductsScreen'
import { colors } from './src/theme'

const navTheme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.bg, card: colors.surface, text: colors.text, border: colors.line, primary: colors.accent },
}
const headerStyle = { headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.text, headerTitleStyle: { fontWeight: '700' } }

const Root = createNativeStackNavigator()
const Shop = createNativeStackNavigator()
const Tabs = createBottomTabNavigator()

// Products -> Product details -> Add/Edit form
function ShopStack() {
  return (
    <Shop.Navigator screenOptions={headerStyle}>
      <Shop.Screen name="Products" component={ProductsScreen} options={{ title: 'PHONE X' }} />
      <Shop.Screen name="ProductDetails" component={ProductDetailsScreen} options={{ title: 'Product details' }} />
      <Shop.Screen name="ProductForm" component={ProductFormScreen} options={({ route }) => ({ title: route.params?.productId ? 'Edit product' : 'Add a product' })} />
    </Shop.Navigator>
  )
}

const ICONS = { Shop: 'storefront-outline', Cart: 'cart-outline', Account: 'person-outline' }

function MainTabs() {
  const { count } = useCart()
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        ...headerStyle,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line },
        tabBarIcon: ({ color, size }) => <Ionicons name={ICONS[route.name]} size={size} color={color} />,
      })}
    >
      <Tabs.Screen name="Shop" component={ShopStack} options={{ headerShown: false }} />
      <Tabs.Screen name="Cart" component={CartScreen} options={{ title: 'Your cart', tabBarBadge: count > 0 ? count : undefined }} />
      <Tabs.Screen name="Account" component={AccountScreen} />
    </Tabs.Navigator>
  )
}

// Login screen first. Logged in (or "continue as guest") -> the shop.
function Navigation() {
  const { ready, token, guest } = useAuth()
  if (!ready) return <Loading />
  const showMain = !!token || guest
  return (
    <NavigationContainer theme={navTheme}>
      <Root.Navigator screenOptions={{ headerShown: false }}>
        {showMain ? <Root.Screen name="Main" component={MainTabs} /> : <Root.Screen name="Login" component={LoginScreen} />}
      </Root.Navigator>
    </NavigationContainer>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ProductsProvider>
          <CartProvider>
            <StatusBar style="light" />
            <Navigation />
          </CartProvider>
        </ProductsProvider>
      </AuthProvider>
    </SafeAreaProvider>
  )
}
