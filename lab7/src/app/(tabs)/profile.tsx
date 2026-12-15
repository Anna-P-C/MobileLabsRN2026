import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../context/AuthContext';

export default function ProfileScreen() {
    const { user, signOut } = useAuth();
    const [username, setUsername] = useState('');
    const [phone, setPhone] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!user) return;
        supabase
            .from('profiles')
            .select('username, phone')
            .eq('id', user.id)
            .single()
            .then(({ data }) => {
                if (data) {
                    setUsername(data.username || '');
                    setPhone(data.phone || '');
                }
                setLoading(false);
            });
    }, [user]);

    const handleSaveProfile = async () => {
        if (!user) return;
        if (!username.trim()) {
            Alert.alert('Помилка', "Ім'я не може бути порожнім");
            return;
        }

        setSaving(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ username: username.trim(), phone: phone.trim() || null })
                .eq('id', user.id);

            if (error) throw error;
            Alert.alert('Збережено', 'Дані профілю оновлено');
        } catch (e: any) {
            Alert.alert('Помилка', e.message);
        } finally {
            setSaving(false);
        }
    };

    const handleChangePassword = async () => {
        if (newPassword.length < 6) {
            Alert.alert('Помилка', 'Новий пароль має містити щонайменше 6 символів');
            return;
        }

        setSaving(true);
        try {
            const { error } = await supabase.auth.updateUser({ password: newPassword });
            if (error) throw error;
            setNewPassword('');
            Alert.alert('Успіх', 'Пароль змінено');
        } catch (e: any) {
            Alert.alert('Помилка', e.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <View style= { styles.center } >
            <ActivityIndicator size="large" color = "#2563eb" />
                </View>
    );
    }

    return (
        <ScrollView style= { styles.container } contentContainerStyle = {{ padding: 16, gap: 16 }
}>
    <View style={ styles.card }>
        <Text style={ styles.sectionTitle }> Особисті дані </Text>
            < Text style = { styles.emailLabel } > Email: { user?.email } </Text>

                < Text style = { styles.label } > Ім & apos;я користувача </Text>
                    < TextInput style = { styles.input } value = { username } onChangeText = { setUsername } />

                        <Text style={ styles.label }> Телефон </Text>
                            < TextInput
style = { styles.input }
placeholder = "+380..."
keyboardType = "phone-pad"
value = { phone }
onChangeText = { setPhone }
    />

    <Pressable style={ styles.saveBtn } onPress = { handleSaveProfile } disabled = { saving } >
        <Text style={ styles.btnText }> Зберегти зміни </Text>
            </Pressable>
            </View>

            < View style = { styles.card } >
                <Text style={ styles.sectionTitle }> Зміна пароля </Text>
                    < TextInput
style = { styles.input }
placeholder = "Новий пароль (мін. 6 символів)"
secureTextEntry
value = { newPassword }
onChangeText = { setNewPassword }
    />
    <Pressable style={ styles.passBtn } onPress = { handleChangePassword } disabled = { saving } >
        <Text style={ styles.btnText }> Оновити пароль </Text>
            </Pressable>
            </View>

            < Pressable style = { styles.logoutBtn } onPress = { signOut } >
                <Text style={ styles.logoutText }> Вийти з акаунту </Text>
                    </Pressable>
                    </ScrollView>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f1f5f9' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, gap: 10 },
    sectionTitle: { fontSize: 17, fontWeight: '700', color: '#0f172a' },
    emailLabel: { fontSize: 14, color: '#64748b', marginBottom: 4 },
    label: { fontSize: 13, fontWeight: '600', color: '#334155' },
    input: {
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 10,
        padding: 12,
        fontSize: 15,
        backgroundColor: '#f8fafc',
    },
    saveBtn: {
        backgroundColor: '#2563eb',
        padding: 14,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 4,
    },
    passBtn: {
        backgroundColor: '#0f172a',
        padding: 14,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 4,
    },
    btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
    logoutBtn: {
        backgroundColor: '#fee2e2',
        padding: 14,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 8,
    },
    logoutText: { color: '#dc2626', fontSize: 15, fontWeight: '700' },
});