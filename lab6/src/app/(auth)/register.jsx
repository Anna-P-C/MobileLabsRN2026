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

export default function RegisterScreen() {
    const { register } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleRegister = async () => {
        const trimmedEmail = email.trim();
        if (!trimmedEmail || !password || !confirmPassword) {
            Alert.alert('Увага', 'Заповніть усі поля.');
            return;
        }

        if (password.length < 6) {
            Alert.alert('Увага', 'Пароль повинен містити щонайменше 6 символів.');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Помилка', 'Паролі не співпадають.');
            return;
        }

        try {
            setSubmitting(true);
            await register(trimmedEmail, password);
            Alert.alert('Успіх', 'Обліковий запис створено!');
        } catch (error) {
            console.error('Помилка реєстрації:', error);
            let msg = 'Не вдалося створити акаунт.';
            if (error.code === 'auth/email-already-in-use') {
                msg = 'Цей email уже зареєстрований.';
            } else if (error.code === 'auth/invalid-email') {
                msg = 'Некоректний формат email.';
            }
            Alert.alert('Помилка реєстрації', msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.inner}
            >
                <View style={styles.card}>
                    <Text style={styles.title}>Реєстрація</Text>
                    <Text style={styles.subtitle}>Створіть новий обліковий запис</Text>

                    <Text style={styles.label}>Email</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="example@gmail.com"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <Text style={styles.label}>Пароль (мін. 6 символів)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Введіть пароль"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />

                    <Text style={styles.label}>Підтвердження пароля</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Повторіть пароль"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry
                    />

                    <TouchableOpacity
                        style={styles.primaryBtn}
                        onPress={handleRegister}
                        disabled={submitting}
                    >
                        {submitting ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.primaryBtnText}>Зареєструватися</Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.footerRow}>
                        <Text style={styles.footerText}>Вже є акаунт? </Text>
                        <Link href="/(auth)/login" asChild>
                            <TouchableOpacity>
                                <Text style={styles.linkText}>Увійти</Text>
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
    primaryBtn: {
        backgroundColor: '#10B981',
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 4,
    },
    primaryBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
    footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
    footerText: { fontSize: 14, color: '#4B5563' },
    linkText: { fontSize: 14, color: '#2563EB', fontWeight: 'bold' },
});
});