import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { supabase } from '../../lib/supabase';

export default function LoginScreen() {
    const [isSignUp, setIsSignUp] = useState(false);
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const handleSubmit = async () => {
        setErrorMsg('');
        if (!email.trim() || !password.trim()) {
            setErrorMsg('Введіть email та пароль');
            return;
        }
        if (isSignUp && !username.trim()) {
            setErrorMsg("Введіть ім'я користувача");
            return;
        }

        setLoading(true);
        try {
            if (isSignUp) {
                const { error } = await supabase.auth.signUp({
                    email: email.trim(),
                    password,
                    options: {
                        data: { username: username.trim() },
                    },
                });
                if (error) throw error;
                Alert.alert('Успіх', 'Акаунт створено!');
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password,
                });
                if (error) throw error;
            }
        } catch (e: any) {
            setErrorMsg(e.message || 'Помилка авторизації');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
      style= { styles.container }
    behavior = { Platform.OS === 'ios' ? 'padding' : undefined }
        >
        <View style={ styles.card }>
            <Text style={ styles.title }> { isSignUp? 'Реєстрація': 'Вхід у магазин' } </Text>
                < Text style = { styles.subtitle } >
                { isSignUp? 'Створіть обліковий запис для покупок': 'Увійдіть, щоб переглянути каталог' }
                    </Text>

    {
        isSignUp && (
            <TextInput
            style={ styles.input }
        placeholder = "Ім'я користувача"
        value = { username }
        onChangeText = { setUsername }
        autoCapitalize = "words"
            />
        )
    }

    <TextInput
          style={ styles.input }
    placeholder = "Email"
    value = { email }
    onChangeText = { setEmail }
    autoCapitalize = "none"
    keyboardType = "email-address"
        />

        <TextInput
          style={ styles.input }
    placeholder = "Пароль (мінімум 6 символів)"
    value = { password }
    onChangeText = { setPassword }
    secureTextEntry
        />

    { errorMsg?<Text style = {styles.error } > { errorMsg } </Text> : null
}

<Pressable style={ styles.button } onPress = { handleSubmit } disabled = { loading } >
{
    loading?(
            <ActivityIndicator color = "#fff" />
          ): (
            <Text style = {styles.buttonText} > { isSignUp? 'Зареєструватися': 'Увійти' } </Text>
          )}
</Pressable>

    < Pressable
style = { styles.switchBtn }
onPress = {() => {
    setIsSignUp((prev) => !prev);
    setErrorMsg('');
}}
        >
    <Text style={ styles.switchText }>
    { isSignUp? 'Вже є акаунт? Увійти': 'Немає акаунту? Зареєструватися' }
        </Text>
        </Pressable>
        </View>
        </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f1f5f9' },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 24,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
    },
    title: { fontSize: 24, fontWeight: '700', color: '#0f172a', marginBottom: 6 },
    subtitle: { fontSize: 14, color: '#64748b', marginBottom: 20 },
    input: {
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 10,
        padding: 12,
        fontSize: 16,
        marginBottom: 12,
        backgroundColor: '#f8fafc',
    },
    error: { color: '#dc2626', fontSize: 13, marginBottom: 12 },
    button: {
        backgroundColor: '#2563eb',
        padding: 14,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 4,
    },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
    switchBtn: { marginTop: 16, alignItems: 'center' },
    switchText: { color: '#2563eb', fontSize: 14, fontWeight: '500' },
});