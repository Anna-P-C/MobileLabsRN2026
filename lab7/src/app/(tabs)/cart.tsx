import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../context/AuthContext';
import { useCart } from '../../../context/CartContext';

export default function CartScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { items, totalPrice, updateQuantity, removeFromCart, clearCart } = useCart();

    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!user) return;
        supabase
            .from('profiles')
            .select('phone')
            .eq('id', user.id)
            .single()
            .then(({ data }) => {
                if (data?.phone) setPhone(data.phone);
            });
    }, [user]);

    const handleOrder = async () => {
        if (!phone.trim() || !address.trim()) {
            Alert.alert('Помилка', 'Вкажіть номер телефону та адресу доставки');
            return;
        }

        setSubmitting(true);
        try {
            const orderItems = items.map((i) => ({
                product_id: i.product.id,
                title: i.product.title,
                price: Number(i.product.price),
                quantity: i.quantity,
            }));

            const { error } = await supabase.from('orders').insert({
                items: orderItems,
                total: totalPrice,
                phone: phone.trim(),
                address: address.trim(),
            });

            if (error) throw error;

            clearCart();
            setAddress('');
            Alert.alert('Замовлення оформлено!', 'Ви можете відстежити його у вкладці «Замовлення»', [
                { text: 'Переглянути', onPress: () => router.push('/(tabs)/orders') },
            ]);
        } catch (e: any) {
            Alert.alert('Помилка оформлення', e.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (items.length === 0) {
        return (
            <View style= { styles.emptyContainer } >
            <Text style={ styles.emptyTitle }> Ваш кошик порожній </Text>
                < Text style = { styles.emptySub } > Додайте товари з каталогу, щоб оформити замовлення </Text>
                    < Pressable style = { styles.goBtn } onPress = {() => router.push('/(tabs)')
    }>
        <Text style={ styles.goBtnText }> Перейти до каталогу </Text>
            </Pressable>
            </View>
    );
}

return (
    <View style= { styles.container } >
    <FlatList
        data={ items }
keyExtractor = {(i) => String(i.product.id)}
contentContainerStyle = {{ padding: 14, gap: 10 }}
renderItem = {({ item }) => (
    <View style= { styles.itemCard } >
    <Image source={ { uri: item.product.image_url } } style = { styles.itemImg } />
        <View style={ styles.itemInfo }>
            <Text style={ styles.itemTitle } numberOfLines = { 2} >
            { item.product.title }
                </Text>
                < Text style = { styles.itemPrice } >
                    {(Number(item.product.price) * item.quantity).toFixed(2)} ₴
</Text>
    < View style = { styles.qtyRow } >
        <Pressable
                  style={ styles.qtyBtn }
onPress = {() => updateQuantity(item.product.id, item.quantity - 1)}
                >
    <Text style={ styles.qtyBtnText }>−</Text>
        </Pressable>
        < Text style = { styles.qtyNum } > { item.quantity } </Text>
            < Pressable
style = { styles.qtyBtn }
onPress = {() => updateQuantity(item.product.id, item.quantity + 1)}
                >
    <Text style={ styles.qtyBtnText }> +</Text>
        </Pressable>
        < Pressable
style = { styles.delBtn }
onPress = {() => removeFromCart(item.product.id)}
                >
    <Text style={ styles.delText }> Видалити </Text>
        </Pressable>
        </View>
        </View>
        </View>
        )}
ListFooterComponent = {
          < View style = { styles.checkoutBox } >
    <Text style={ styles.sectionTitle }> Оформлення замовлення </Text>
        < TextInput
style = { styles.input }
placeholder = "Телефон (+380...)"
keyboardType = "phone-pad"
value = { phone }
onChangeText = { setPhone }
    />
    <TextInput
              style={ styles.input }
placeholder = "Адреса доставки (місто, відділення або вулиця)"
value = { address }
onChangeText = { setAddress }
    />
    <View style={ styles.totalRow }>
        <Text style={ styles.totalLabel }> Разом до сплати: </Text>
            < Text style = { styles.totalVal } > { totalPrice.toFixed(2) } ₴</Text>
                </View>
                < Pressable style = { styles.orderBtn } onPress = { handleOrder } disabled = { submitting } >
                {
                    submitting?(
                <ActivityIndicator color = "#fff" />
              ): (
                            <Text style = {styles.orderBtnText} > Підтвердити замовлення </Text>
              )}
</Pressable>
    </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f1f5f9' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    emptyTitle: { fontSize: 20, fontWeight: '700', color: '#0f172a', marginBottom: 6 },
    emptySub: { fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 20 },
    goBtn: { backgroundColor: '#2563eb', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
    goBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
    itemCard: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 10,
        gap: 12,
        elevation: 1,
    },
    itemImg: { width: 76, height: 76, borderRadius: 8, backgroundColor: '#e2e8f0' },
    itemInfo: { flex: 1, justifyContent: 'space-between' },
    itemTitle: { fontSize: 14, fontWeight: '600', color: '#0f172a' },
    itemPrice: { fontSize: 15, fontWeight: '700', color: '#2563eb' },
    qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
    qtyBtn: {
        width: 28,
        height: 28,
        borderRadius: 6,
        backgroundColor: '#e2e8f0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    qtyBtnText: { fontSize: 16, fontWeight: '700' },
    qtyNum: { fontSize: 15, fontWeight: '600', minWidth: 18, textAlign: 'center' },
    delBtn: { marginLeft: 'auto' },
    delText: { color: '#dc2626', fontSize: 13, fontWeight: '500' },
    checkoutBox: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginTop: 10,
        gap: 10,
    },
    sectionTitle: { fontSize: 17, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
    input: {
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 10,
        padding: 12,
        fontSize: 15,
        backgroundColor: '#f8fafc',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 6,
        paddingTop: 10,
        borderTopWidth: 1,
        borderColor: '#e2e8f0',
    },
    totalLabel: { fontSize: 16, fontWeight: '600', color: '#334155' },
    totalVal: { fontSize: 20, fontWeight: '800', color: '#0f172a' },
    orderBtn: {
        backgroundColor: '#16a34a',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 4,
    },
    orderBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});