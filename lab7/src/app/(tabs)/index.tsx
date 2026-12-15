import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../../lib/supabase';
import { Product } from '../../../context/CartContext';

const CATEGORIES = [
    { key: 'all', label: 'Усі' },
    { key: 'audio', label: 'Аудіо' },
    { key: 'peripherals', label: 'Периферія' },
    { key: 'wearables', label: 'Годинники' },
    { key: 'accessories', label: 'Аксесуари' },
];

type SortOption = 'newest' | 'price_asc' | 'price_desc';

export default function CatalogScreen() {
    const router = useRouter();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('all');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [onlyInStock, setOnlyInStock] = useState(false);
    const [sortBy, setSortBy] = useState<SortOption>('newest');

    const fetchProducts = useCallback(async () => {
        let query = supabase.from('products').select('*');

        if (search.trim()) {
            query = query.ilike('title', `%${search.trim()}%`);
        }
        if (category !== 'all') {
            query = query.eq('category', category);
        }
        if (minPrice.trim() && !isNaN(Number(minPrice))) {
            query = query.gte('price', Number(minPrice));
        }
        if (maxPrice.trim() && !isNaN(Number(maxPrice))) {
            query = query.lte('price', Number(maxPrice));
        }
        if (onlyInStock) {
            query = query.eq('in_stock', true);
        }

        if (sortBy === 'price_asc') {
            query = query.order('price', { ascending: true });
        } else if (sortBy === 'price_desc') {
            query = query.order('price', { ascending: false });
        } else {
            query = query.order('created_at', { ascending: false });
        }

        const { data, error } = await query;
        if (!error && data) {
            setProducts(data as Product[]);
        }
        setLoading(false);
        setRefreshing(false);
    }, [search, category, minPrice, maxPrice, onlyInStock, sortBy]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const cycleSort = () => {
        setSortBy((prev) =>
            prev === 'newest' ? 'price_asc' : prev === 'price_asc' ? 'price_desc' : 'newest'
        );
    };

    const sortLabel =
        sortBy === 'newest'
            ? 'Сортування: новіші'
            : sortBy === 'price_asc'
                ? 'Ціна: від дешевих'
                : 'Ціна: від дорогих';

    const renderItem = ({ item }: { item: Product }) => (
        <Pressable
      style= { styles.card }
    onPress = {() => router.push(`/product/${item.id}`)
}
    >
    <Image source={ { uri: item.image_url } } style = { styles.cardImage } />
        {!item.in_stock && (
            <View style={ styles.outBadge }>
                <Text style={ styles.outBadgeText }> Немає в наявності </Text>
                    </View>
      )}
<View style={ styles.cardBody }>
    <Text style={ styles.cardCategory }> { item.category } </Text>
        < Text style = { styles.cardTitle } numberOfLines = { 2} >
        { item.title }
            </Text>
            < Text style = { styles.cardPrice } > { Number(item.price).toFixed(2) } ₴</Text>
                </View>
                </Pressable>
  );

return (
    <View style= { styles.container } >
    <View style={ styles.filtersBox }>
        <TextInput
          style={ styles.searchInput }
placeholder = "Пошук товарів за назвою..."
value = { search }
onChangeText = { setSearch }
    />

    <ScrollView horizontal showsHorizontalScrollIndicator = { false} style = { styles.catScroll } >
    {
        CATEGORIES.map((c) => (
            <Pressable
              key= { c.key }
              style = { [styles.catChip, category === c.key && styles.catChipActive]}
              onPress = {() => setCategory(c.key)}
        >
        <Text style={ [styles.catText, category === c.key && styles.catTextActive] }>
        { c.label }
            </Text>
            </Pressable>
          ))}
</ScrollView>

    < View style = { styles.row } >
        <TextInput
            style={ styles.priceInput }
placeholder = "Ціна від"
keyboardType = "numeric"
value = { minPrice }
onChangeText = { setMinPrice }
    />
    <TextInput
            style={ styles.priceInput }
placeholder = "Ціна до"
keyboardType = "numeric"
value = { maxPrice }
onChangeText = { setMaxPrice }
    />
    <Pressable style={ styles.sortBtn } onPress = { cycleSort } >
        <Text style={ styles.sortBtnText }> { sortLabel } </Text>
            </Pressable>
            </View>

            < View style = { styles.stockRow } >
                <Text style={ styles.stockLabel }> Лише в наявності </Text>
                    < Switch value = { onlyInStock } onValueChange = { setOnlyInStock } />
                        </View>
                        </View>

{
    loading ? (
        <View style= { styles.center } >
        <ActivityIndicator size="large" color = "#2563eb" />
            </View>
      ) : (
        <FlatList
          data= { products }
    keyExtractor = {(item) => String(item.id)
}
numColumns = { 2}
columnWrapperStyle = { styles.columnWrapper }
contentContainerStyle = { styles.listContent }
renderItem = { renderItem }
refreshControl = {
            < RefreshControl
refreshing = { refreshing }
onRefresh = {() => {
    setRefreshing(true);
    fetchProducts();
}}
            />
          }
ListEmptyComponent = {
            < Text style = { styles.emptyText } > За вашим запитом товарів не знайдено </Text>
          }
        />
      )}
</View>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f1f5f9' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    filtersBox: {
        backgroundColor: '#fff',
        padding: 12,
        borderBottomWidth: 1,
        borderColor: '#e2e8f0',
        gap: 8,
    },
    searchInput: {
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 15,
        backgroundColor: '#f8fafc',
    },
    catScroll: { flexDirection: 'row' },
    catChip: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: '#e2e8f0',
        marginRight: 8,
    },
    catChipActive: { backgroundColor: '#2563eb' },
    catText: { fontSize: 13, fontWeight: '600', color: '#334155' },
    catTextActive: { color: '#fff' },
    row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
    priceInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
        fontSize: 13,
        backgroundColor: '#f8fafc',
    },
    sortBtn: {
        backgroundColor: '#eff6ff',
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#bfdbfe',
    },
    sortBtnText: { fontSize: 12, fontWeight: '600', color: '#1d4ed8' },
    stockRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    stockLabel: { fontSize: 14, color: '#334155', fontWeight: '500' },
    listContent: { padding: 10 },
    columnWrapper: { justifyContent: 'space-between', marginBottom: 10 },
    card: {
        width: '48.5%',
        backgroundColor: '#fff',
        borderRadius: 12,
        overflow: 'hidden',
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 6,
    },
    cardImage: { width: '100%', height: 130, backgroundColor: '#e2e8f0' },
    outBadge: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: 'rgba(220,38,38,0.9)',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    outBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
    cardBody: { padding: 10 },
    cardCategory: { fontSize: 11, color: '#64748b', textTransform: 'uppercase', marginBottom: 2 },
    cardTitle: { fontSize: 14, fontWeight: '600', color: '#0f172a', height: 38 },
    cardPrice: { fontSize: 15, fontWeight: '800', color: '#2563eb', marginTop: 6 },
    emptyText: { textAlign: 'center', color: '#64748b', marginTop: 40, fontSize: 15 },
});