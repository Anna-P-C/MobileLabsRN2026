import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { supabase } from '../../../lib/supabase';
import { Product, useCart } from '../../../context/CartContext';

export default function ProductDetailsScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { addToCart } = useCart();

    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        const fetchProduct = async () => {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('id', Number(id))
                .single();

            if (!error && data) {
                setProduct(data as Product);
            }
            setLoading(false);
        };
        fetchProduct();
    }, [id]);

    if (loading) {
        return (
            <View style= { styles.center } >
            <ActivityIndicator size="large" color = "#2563eb" />
                </View>
    );
    }

    if (!product) {
        return (
            <View style= { styles.center } >
            <Text style={ styles.errorText }> Товар не знайдено </Text>
                </View>
    );
    }

    const handleAdd = () => {
        addToCart(product, quantity);
        Alert.alert('Додано в кошик', `${product.title} (${quantity} шт.)`, [
            { text: 'Продовжити покупки', style: 'cancel' },
            { text: 'Перейти в кошик', onPress: () => router.push('/(tabs)/cart') },
        ]);
    };

    return (
        <ScrollView style= { styles.container } contentContainerStyle = {{ paddingBottom: 32 }
}>
    <Image source={ { uri: product.image_url } } style = { styles.image } />
        <View style={ styles.content }>
            <View style={ styles.badgeRow }>
                <Text style={ styles.category }> { product.category.toUpperCase() } </Text>
                    < Text style = { [styles.stock, { color: product.in_stock ? '#16a34a' : '#dc2626' }]} >
                    { product.in_stock ? 'В наявності' : 'Немає в наявності' }
                        </Text>
                        </View>

                        < Text style = { styles.title } > { product.title } </Text>
                            < Text style = { styles.price } > { Number(product.price).toFixed(2) } ₴</Text>
                                < Text style = { styles.description } > { product.description } </Text>

{
    product.in_stock && (
        <>
        <View style={ styles.qtyRow }>
            <Text style={ styles.qtyLabel }> Кількість: </Text>
                < View style = { styles.qtyControls } >
                    <Pressable
                  style={ styles.qtyBtn }
    onPress = {() => setQuantity((q) => Math.max(1, q - 1))
}
                >
    <Text style={ styles.qtyBtnText }>−</Text>
        </Pressable>
        < Text style = { styles.qtyValue } > { quantity } </Text>
            < Pressable style = { styles.qtyBtn } onPress = {() => setQuantity((q) => q + 1)}>
                <Text style={ styles.qtyBtnText }> +</Text>
                    </Pressable>
                    </View>
                    </View>

                    < Pressable style = { styles.addBtn } onPress = { handleAdd } >
                        <Text style={ styles.addBtnText }>
                            Додати в кошик • { (Number(product.price) * quantity).toFixed(2) } ₴
</Text>
    </Pressable>
    </>
        )}
</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    errorText: { fontSize: 16, color: '#64748b' },
    image: { width: '100%', height: 280, backgroundColor: '#f1f5f9' },
    content: { padding: 20 },
    badgeRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    category: { fontSize: 12, fontWeight: '700', color: '#2563eb' },
    stock: { fontSize: 13, fontWeight: '600' },
    title: { fontSize: 22, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
    price: { fontSize: 24, fontWeight: '800', color: '#1e293b', marginBottom: 16 },
    description: { fontSize: 15, lineHeight: 22, color: '#475569', marginBottom: 24 },
    qtyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#e2e8f0',
    },
    qtyLabel: { fontSize: 16, fontWeight: '600', color: '#0f172a' },
    qtyControls: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    qtyBtn: {
        width: 36,
        height: 36,
        borderRadius: 8,
        backgroundColor: '#e2e8f0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    qtyBtnText: { fontSize: 20, fontWeight: '700', color: '#0f172a' },
    qtyValue: { fontSize: 18, fontWeight: '700', minWidth: 24, textAlign: 'center' },
    addBtn: {
        backgroundColor: '#2563eb',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    addBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});