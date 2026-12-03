import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Stack, Redirect } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function AuthLayout() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator size="large" color="#2563EB" />
            </View>
        );
    }

    if (user) {
        return <Redirect href="/(app)/profile" />;
    }

    return (
        <Stack
            screenOptions={{
                headerStyle: { backgroundColor: '#2563EB' },
                headerTintColor: '#FFFFFF',
                headerTitleStyle: { fontWeight: 'bold' },
            }}
        >
            <Stack.Screen name="login" options={{ title: 'Вхід у систему' }} />
            <Stack.Screen name="register" options={{ title: 'Реєстрація' }} />
        </Stack>
    );
}

const styles = StyleSheet.create({
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
    },
});