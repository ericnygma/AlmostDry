
  // Import the functions you need from the SDKs you need
//   import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.11/firebase-app.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyDuAT2UWqLS-yfv_te2cwDvYt0q6d8xzH8",
    authDomain: "penguin-90c73.firebaseapp.com",
    projectId: "penguin-90c73",
    storageBucket: "penguin-90c73.appspot.com",
    messagingSenderId: "932014378832",
    appId: "1:932014378832:web:c648f929e424a0a10c6655"
  };

  // Initialize Firebase
  firebase.initializeApp(firebaseConfig);

  const auth = firebase.auth();

  var db = firebase.firestore();
  const feeds = db.collection('feeds'); 
  const messages = db.collection('messages') 
  const users = db.collection('users')

  // Bundled penguin avatars (in avatars/), used when a profile has none.
  const PENGUIN_AVATARS = [
    'avatars/penguin-1.svg',
    'avatars/penguin-2.svg',
    'avatars/penguin-3.svg',
    'avatars/penguin-4.svg',
  ];
  function defaultAvatar() {
    return PENGUIN_AVATARS[0];
  }
  function randomAvatar() {
    return PENGUIN_AVATARS[Math.floor(Math.random() * PENGUIN_AVATARS.length)];
  }

  // Sign-in guard: every page except Sign up and Sign in needs an account.
  // Signed-out visitors are sent to Sign in.
  const PUBLIC_PAGES = ['', 'index.html', 'signin_user.html'];
  auth.onAuthStateChanged((user) => {
    const page = window.location.pathname.split('/').pop();
    if (!user && !PUBLIC_PAGES.includes(page)) {
      window.location.replace('signin_user.html');
    }
  });
