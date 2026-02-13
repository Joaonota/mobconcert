// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyAQ4gxx6YmbEchXkwrDhM_LIzVHT3cx59Y",
    authDomain: "cornelder-manager.firebaseapp.com",
    projectId: "cornelder-manager",
    storageBucket: "cornelder-manager.appspot.com",
    messagingSenderId: "364661854975",
    appId: "1:364661854975:web:94ae4b582c6d23698272ca",
    measurementId: "G-32ZJ3NJ56P"
};

// Initialize Firebase
try {
    firebase.initializeApp(firebaseConfig);
    window.db_firestore = firebase.firestore();
    console.log("Firebase Initialized Successfully");
} catch (error) {
    console.error("Firebase Initialization Error:", error);
}
