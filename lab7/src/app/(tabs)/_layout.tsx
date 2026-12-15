import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../../../context/CartContext';

export default function TabsLayout() {
    const { totalCount } = useCart();

    return (
        <Tabs
      screenOptions= {{
        tabBarActiveTintColor: '#2563eb',
            tabBarInactiveTintColor: '#64748b',
                headerStyle: { backgroundColor: '#fff' },
        headerTitleStyle: { fontWeight: '700' },
    }
}
    >
    <Tabs.Screen
        name="index"
options = {{
    title: 'Каталог',
        tabBarIcon: ({ color, size }) => <Ionicons name="grid-outline" size = { size } color = { color } />,
        }}
      />
    < Tabs.Screen
name = "cart"
options = {{
    title: 'Кошик',
        tabBarBadge: totalCount > 0 ? totalCount : undefined,
            tabBarIcon: ({ color, size }) => <Ionicons name="cart-outline" size = { size } color = { color } />,
        }}
      />
    < Tabs.Screen
name = "orders"
options = {{
    title: 'Замовлення',
        tabBarIcon: ({ color, size }) => <Ionicons name="receipt-outline" size = { size } color = { color } />,
        }}
      />
    < Tabs.Screen
name = "profile"
options = {{
    title: 'Профіль',
        tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size = { size } color = { color } />,
        }}
      />
    </Tabs>
  );
}