import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
    const { login, resetPassword } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleLogin = async () => {
        const trimmedEmail = email.trim();
        if (!trimmedEmail || !password) {
            Alert.alert('Увага', 'Введіть email та пароль.');
            return;
        }

        try {
            setSubmitting(true);
            await login(trimmedEmail, password);
        } catch (error) {
            console.error('Помилка входу:', error);
            Alert.alert('Помилка входу', 'Невірний email або пароль.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleResetPassword = async () => {
        const trimmedEmail = email.trim();
        if (!trimmedEmail) {
            Alert.alert('Відновлення пароля', 'Спочатку введіть свій email у поле вище.');
            return;
        }

        try {
            await resetPassword(trimmedEmail);
            Alert.alert(
                'Лист відправлено',
                `Інструкції для скидання пароля надіслано на ${trimmedEmail}.`
            );
        } catch (error) {
            console.error('Помилка скидання пароля:', error);
            Alert.alert('Помилка', 'Не вдалося надіслати лист. Перевірте правильність email.');
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.inner}
            >
                <View style={styles.card}>
                    <Text style={styles.title}>Авторизація</Text>
                    <Text style={styles.subtitle}>Увійдіть у свій обліковий запис Firebase</Text>

                    <Text style={styles.label}>Email</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="example@gmail.com"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <Text style={styles.label}>Пароль</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Введіть пароль"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />

                    <TouchableOpacity style={styles.forgotBtn} onPress={handleResetPassword}>
                        <Text style={styles.forgotText}>Забули пароль? Скинути через email</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.primaryBtn}
                        onPress={handleLogin}
                        disabled={submitting}
                    >
                        {submitting ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.primaryBtnText}>Увійти</Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.footerRow}>
                        <Text style={styles.footerText}>Немає акаунту? </Text>
                        <Link href="/(auth)/register" asChild>
                            <TouchableOpacity>
                                <Text style={styles.linkText}>Зареєструватися</Text>
                            </TouchableOpacity>
                        </Link>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F3F4F6' },
    inner: { flex: 1, justifyContent: 'center', padding: 20 },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 20,
        elevation: 2,
    },
    title: { fontSize: 22, fontWeight: 'bold', color: '#111827', marginBottom: 4 },
    subtitle: { fontSize: 14, color: '#6B7280', marginBottom: 18 },
    label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
    input: {
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 8,
        padding: 12,
        fontSize: 15,
        marginBottom: 14,
        backgroundColor: '#F9FAFB',
    },
    forgotBtn: { alignSelf: 'flex-end', marginBottom: 18 },
    forgotText: { color: '#2563EB', fontSize: 13, fontWeight: '500' },
    primaryBtn: {
        backgroundColor: '#2563EB',
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
    },
    primaryBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
    footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
    footerText: { fontSize: 14, color: '#4B5563' },
    linkText: { fontSize: 14, color: '#2563EB', fontWeight: 'bold' },
});