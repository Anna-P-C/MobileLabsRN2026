import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    Alert,
    ScrollView,
    Modal,
    ActivityIndicator,
} from 'react-native';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';

export default function ProfileScreen() {
    const { user, logout, deleteAccount } = useAuth();

    const [name, setName] = useState('');
    const [age, setAge] = useState('');
    const [city, setCity] = useState('');

    const [loadingProfile, setLoadingProfile] = useState(true);
    const [saving, setSaving] = useState(false);

    const [reauthModalVisible, setReauthModalVisible] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState('');
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            if (!user?.uid) return;
            try {
                const docRef = doc(db, 'users', user.uid);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setName(data.name || '');
                    setAge(data.age ? String(data.age) : '');
                    setCity(data.city || '');
                }
            } catch (error) {
                console.error('Помилка завантаження профілю:', error);
                Alert.alert('Помилка', 'Не вдалося завантажити дані профілю.');
            } finally {
                setLoadingProfile(false);
            }
        };

        fetchProfile();
    }, [user?.uid]);

    const handleSaveProfile = async () => {
        if (!user?.uid) return;

        try {
            setSaving(true);
            const docRef = doc(db, 'users', user.uid);
            await setDoc(
                docRef,
                {
                    email: user.email,
                    name: name.trim(),
                    age: age.trim(),
                    city: city.trim(),
                    updatedAt: new Date().toISOString(),
                },
                { merge: true }
            );
            Alert.alert('Успіх', 'Дані профілю збережено у Cloud Firestore!');
        } catch (error) {
            console.error('Помилка збереження профілю:', error);
            Alert.alert('Помилка', 'Не вдалося оновити профіль.');
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            Alert.alert('Помилка', 'Не вдалося вийти з системи.');
        }
    };

    const confirmDeletePrompt = () => {
        Alert.alert(
            'Видалення акаунту',
            'Ви впевнені, що хочете назавжди видалити свій обліковий запис та всі дані профілю?',
            [
                { text: 'Скасувати', style: 'cancel' },
                {
                    text: 'Продовжити',
                    style: 'destructive',
                    onPress: () => {
                        setConfirmPassword('');
                        setReauthModalVisible(true);
                    },
                },
            ]
        );
    };

    const handleFinalDelete = async () => {
        if (!confirmPassword) {
            Alert.alert('Увага', 'Введіть поточний пароль для підтвердження.');
            return;
        }

        try {
            setDeleting(true);
            await deleteAccount(confirmPassword);
            setReauthModalVisible(false);
        } catch (error) {
            console.error('Помилка видалення акаунту:', error);
            Alert.alert('Помилка', 'Невірний пароль або не вдалося видалити акаунт.');
        } finally {
            setDeleting(false);
        }
    };

    if (loadingProfile) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator size="large" color="#2563EB" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.infoCard}>
                    <Ionicons name="person-circle-outline" size={56} color="#2563EB" />
                    <Text style={styles.emailText}>{user?.email}</Text>
                    <Text style={styles.uidText}>UID: {user?.uid}</Text>
                </View>

                <View style={styles.formCard}>
                    <Text style={styles.sectionTitle}>Персональні дані (Firestore)</Text>

                    <Text style={styles.label}>Ім'я</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Введіть ваше ім'я"
                        value={name}
                        onChangeText={setName}
                    />

                    <Text style={styles.label}>Вік</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Введіть ваш вік"
                        value={age}
                        onChangeText={setAge}
                        keyboardType="numeric"
                    />

                    <Text style={styles.label}>Місто</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Введіть ваше місто"
                        value={city}
                        onChangeText={setCity}
                    />

                    <TouchableOpacity
                        style={styles.saveBtn}
                        onPress={handleSaveProfile}
                        disabled={saving}
                    >
                        <Ionicons name="save-outline" size={20} color="#FFFFFF" />
                        <Text style={styles.saveBtnText}>
                            {saving ? 'Збереження...' : 'Зберегти профіль'}
                        </Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={20} color="#374151" />
                    <Text style={styles.logoutBtnText}>Вийти із системи</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.deleteBtn} onPress={confirmDeletePrompt}>
                    <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
                    <Text style={styles.deleteBtnText}>Видалити акаунт</Text>
                </TouchableOpacity>
            </ScrollView>

            <Modal visible={reauthModalVisible} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Підтвердження пароля</Text>
                        <Text style={styles.modalSubtitle}>
                            Для безпеки введіть ваш поточний пароль перед остаточним видаленням облікового запису:
                        </Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Поточний пароль"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                            autoFocus
                        />

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={[styles.modalBtn, styles.cancelBtn]}
                                onPress={() => setReauthModalVisible(false)}
                                disabled={deleting}
                            >
                                <Text style={styles.cancelBtnText}>Скасувати</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalBtn, styles.confirmDeleteBtn]}
                                onPress={handleFinalDelete}
                                disabled={deleting}
                            >
                                <Text style={styles.confirmDeleteBtnText}>
                                    {deleting ? 'Видалення...' : 'Видалити назавжди'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F3F4F6' },
    loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    scrollContent: { padding: 16, paddingBottom: 32 },
    infoCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 16,
        alignItems: 'center',
        marginBottom: 14,
        elevation: 2,
    },
    emailText: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginTop: 6 },
    uidText: { fontSize: 12, color: '#6B7280', marginTop: 4 },
    formCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 18,
        marginBottom: 14,
        elevation: 2,
    },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 14 },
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
    saveBtn: {
        flexDirection: 'row',
        backgroundColor: '#10B981',
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 4,
    },
    saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
    logoutBtn: {
        flexDirection: 'row',
        backgroundColor: '#E5E7EB',
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    logoutBtnText: { color: '#374151', fontSize: 15, fontWeight: 'bold', marginLeft: 8 },
    deleteBtn: {
        flexDirection: 'row',
        backgroundColor: '#EF4444',
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold', marginLeft: 8 },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalCard: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 20 },
    modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
    modalSubtitle: { fontSize: 14, color: '#4B5563', marginBottom: 14 },
    modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
    modalBtn: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8 },
    cancelBtn: { backgroundColor: '#E5E7EB' },
    cancelBtnText: { color: '#374151', fontWeight: '600' },
    confirmDeleteBtn: { backgroundColor: '#EF4444' },
    confirmDeleteBtnText: { color: '#FFFFFF', fontWeight: 'bold' },
});