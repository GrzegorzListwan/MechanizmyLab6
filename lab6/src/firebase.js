import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { getFirestore, collection, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyCpmcLa4OMtiumApI02dSEiHlqxmiJCfls',
  authDomain: 'laboratoria5mechanizmy.firebaseapp.com',
  projectId: 'laboratoria5mechanizmy',
  storageBucket: 'laboratoria5mechanizmy.firebasestorage.app',
  messagingSenderId: '762980222990',
  appId: '1:762980222990:web:e116e5e9e146261022145f'
};

const app = initializeApp(firebaseConfig);

const storage = getStorage(app);
const db = getFirestore(app);
const auth = getAuth(app);

export { storage, db, auth, ref, uploadBytes, getDownloadURL, deleteObject, collection, getDocs, addDoc, deleteDoc, doc, signInWithEmailAndPassword, signOut, onAuthStateChanged };
