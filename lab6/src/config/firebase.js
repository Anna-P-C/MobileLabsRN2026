import { Platform } from 'react-native';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
    initializeAuth,
    getAuth,
    getReactNativePersistence,
    browserLocalPersistence,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
    apiKey: "AIzaSyCSGtosw7xgoPpjPmSjVQZeHrA3_5mLH7s",
    authDomain: "mobilelab6-2dd93.firebaseapp.com",
    projectId: "mobilelab6-2dd93",
    storageBucket: "mobilelab6-2dd93.firebasestorage.app",
    messagingSenderId: "145441701818",
    appId: "1:145441701818:web:d980a919b5bfcc9d146783"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let auth;
try {
    auth = initializeAuth(app, {
        persistence:
            Platform.OS === 'web'
                ? browserLocalPersistence
                : getReactNativePersistence(AsyncStorage),
    });
} catch (error) {
    auth = getAuth(app);
}

const db = getFirestore(app);

export { app, auth, db };