// firebase-config.js

// IMPORTANTE: Substitua os valores abaixo pelos dados do seu projeto no Firebase.
// Você pode encontrar essas informações no Console do Firebase, em:
// Configurações do projeto (ícone de engrenagem) > Geral > Seus apps > App da Web.
const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "SEU_AUTH_DOMAIN",
  projectId: "SEU_PROJECT_ID",
  storageBucket: "SEU_STORAGE_BUCKET",
  messagingSenderId: "SEU_MESSAGING_SENDER_ID",
  appId: "SEU_APP_ID"
};

// Inicializa o Firebase para que possa ser usado em outros scripts
firebase.initializeApp(firebaseConfig);