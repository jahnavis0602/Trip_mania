import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyABXeM-LZMD5jxeTrJIs49m5_1DzJFgokM",
  authDomain: "trip-mania-c9753.firebaseapp.com",
  projectId: "trip-mania-c9753",
  storageBucket: "trip-mania-c9753.appspot.com",  // ✅ corrected
  messagingSenderId: "544730399843",
  appId: "1:544730399843:web:70960d6890f9801d4d2456",
  measurementId: "G-VVTBWM3ETL"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Initialize Cloud Storage and get a reference to the service
export const storage = getStorage(app);

export default app;