import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { supabase } from '../../../lib/supabase';

type OrderItem = {
    product_id: number;
    title: string;
    price: number;
    quantity: number;
};

type Order = {
    id: number;
    items: OrderItem[];
    total: number;
    phone: string;
    address: string;
    status: string;
    created_at: string;
};

const STATUS_LABELS: Record<string, string> = {
    new: 'Нове',
    confirmed: 'Підтверджено',
    shipped: 'Відправлено',
    done: 'Виконано',
    cancelled: 'Скасовано',
};

export default function OrdersScreen() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchOrders = useCallback(async () => {
        const { data, error } = await supabase
            .from('orders')
            .select('*')
            .order('created_at', { ascending: false });

        if (!error && data) {
            setOrders(data as Order[]);
        }
        setLoading(false);
        setRefreshing(false);
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchOrders();
        }, [fetchOrders])
    );

    if (loading) {
        return (
            <View style= { styles.center } >
            <ActivityIndicator size="large" color = "#2563eb" />
                </View>
    );
    }

    return (
        <FlatList
      style= { styles.container }
    contentContainerStyle = {{ padding: 14, gap: 12 }
}
data = { orders }
keyExtractor = {(o) => String(o.id)}
refreshControl = {
        < RefreshControl
refreshing = { refreshing }
onRefresh = {() => {
    setRefreshing(true);
    fetchOrders();
}}
        />
      }
ListEmptyComponent = {
        < Text style = { styles.emptyText } > У вас ще немає оформлених замовлень </Text>
      }
renderItem = {({ item }) => (
    <View style= { styles.card } >
    <View style={ styles.headerRow }>
        <Text style={ styles.orderId }> Замовлення #{ item.id } </Text>
            < View style = { styles.statusBadge } >
                <Text style={ styles.statusText }> { STATUS_LABELS[item.status] || item.status } </Text>
                    </View>
                    </View>

                    < Text style = { styles.dateText } >
                    { new Date(item.created_at).toLocaleString('uk-UA') }
                        </Text>

                        < View style = { styles.itemsList } >
                        {
                            item.items.map((prod, idx) => (
                                <Text key= { idx } style = { styles.prodLine } >
                • { prod.title } × { prod.quantity }({(prod.price * prod.quantity).toFixed(2)} ₴)
</Text>
            ))}
</View>

    < Text style = { styles.metaText } > Тел.: { item.phone } </Text>
        < Text style = { styles.metaText } > Адреса: { item.address } </Text>

            < View style = { styles.footerRow } >
                <Text style={ styles.totalLabel }> Сума: </Text>
                    < Text style = { styles.totalVal } > { Number(item.total).toFixed(2) } ₴</Text>
                        </View>
                        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f1f5f9' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { textAlign: 'center', color: '#64748b', marginTop: 48, fontSize: 15 },
    card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, elevation: 1, gap: 6 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    orderId: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
    statusBadge: {
        backgroundColor: '#dbeafe',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: { color: '#1d4ed8', fontSize: 12, fontWeight: '700' },
    dateText: { fontSize: 12, color: '#64748b' },
    itemsList: {
        marginVertical: 6,
        paddingVertical: 8,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#f1f5f9',
        gap: 4,
    },
    prodLine: { fontSize: 13, color: '#334155' },
    metaText: { fontSize: 13, color: '#475569' },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 6,
        paddingTop: 8,
        borderTopWidth: 1,
        borderColor: '#e2e8f0',
    },
    totalLabel: { fontSize: 15, fontWeight: '600', color: '#334155' },
    totalVal: { fontSize: 16, fontWeight: '800', color: '#16a34a' },
});