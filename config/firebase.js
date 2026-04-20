import admin from 'firebase-admin';

let initialized = false;

const initFirebase = () => {
  if (initialized) return;
  try {
    const serviceAccount = {
      project_id: process.env.FIREBASE_PROJECT_ID || 'brandpulse-ai-91c6b',
      client_email: process.env.FIREBASE_CLIENT_EMAIL || 'firebase-adminsdk@brandpulse-ai-91c6b.iam.gserviceaccount.com',
      private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n') || process.env.FIREBASE_PRIVATE_KEY || ''
    };
    if (serviceAccount.private_key && serviceAccount.private_key.length > 100) {
      admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
      initialized = true;
    } else {
      console.log('Firebase: Running in demo mode (no valid private key)');
    }
  } catch (error) {
    console.log('Firebase init error:', error.message);
  }
};

initFirebase();

export default admin;