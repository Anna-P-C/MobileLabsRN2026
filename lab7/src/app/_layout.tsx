import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import { CartProvider } from '../../context/CartContext';

function RootNavigator() {
    const { session, loading } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (loading) return;

        const inAuthGroup = segments[0] === 'login';

        if (!session && !inAuthGroup) {
            router.replace('/login');
        } else if (session && inAuthGroup) {
            router.replace('/(tabs)');
        }
    }, [session, loading, segments]);

    if (loading) {
        return (
            <View style= {{ flex: 1, justifyContent: 'center', alignItems: 'center' }
    }>
        <ActivityIndicator size="large" color = "#2563eb" />
            </View>
    );
}

return (
    <Stack screenOptions= {{ headerShown: false }}>
        <Stack.Screen name="login" />
            <Stack.Screen name="(tabs)" />
                <Stack.Screen
        name="product/[id]"
options = {{ headerShown: true, title: 'Деталі товару', headerBackTitle: 'Назад' }}
      />
    </Stack>
  );
}

export default function RootLayout() {
    return (
        <AuthProvider>
        <CartProvider>
        <RootNavigator />
        </CartProvider>
        </AuthProvider>
    );
}