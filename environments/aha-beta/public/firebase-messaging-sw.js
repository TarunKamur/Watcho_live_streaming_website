importScripts("https://www.gstatic.com/firebasejs/9.2.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/9.2.0/firebase-messaging-compat.js");

// Initializing the Firebase app in the service worker by passing in app's Firebase config object.
// https://firebase.google.com/docs/web/setup#config-object

// Can't access from app config in service worker files. So hardcoding here
const firebaseConfig = {
  apiKey: "AIzaSyBLfHDyCaJ2f-nf8Glacj2vhBiPQbPTgVQ",
  authDomain: "fcm-test-32b3a.firebaseapp.com",
  projectId: "fcm-test-32b3a",
  storageBucket: "fcm-test-32b3a.appspot.com",
  messagingSenderId: "809911243378",
  appId: "1:809911243378:web:5ad08aefabc1dd6aa1e8eb",
  measurementId: "G-8DSMEXBX39",
};

firebase.initializeApp(firebaseConfig);

// Retrieve an instance of Firebase Messaging so that it can handle background messages.
const messaging = firebase.messaging();
/**
 * Using notifiction instead of data object might result in two notifications. Refer to discussion below for more info
 * https://github.com/firebase/firebase-js-sdk/issues/6670
 */
messaging.onBackgroundMessage((payload) => {
  console.log("[firebase-messaging-sw.js] Received background message ", payload);
  const notificationTitle = payload.notification.title || payload?.data?.payload;
  const notificationOptions = {
    body: payload?.notification?.body || payload?.data?.message,
    icon: payload?.notification?.image || payload?.data?.iconurl,
    data: {
      url: payload?.data?.launchurl, // This should contain the URL you want to open
    },
  };
  self.registration.showNotification(notificationTitle, notificationOptions);
});

self.addEventListener("notificationclick", function (event) {
  console.log("On notification click: ", event.notification.tag);
  // Android doesn’t close the notification when you click on it
  event.notification.close();

  console.debug("SW notification click event", event);
  const url = event?.notification?.data?.url || "/";
  event.waitUntil(
    clients.matchAll({ type: "window" }).then((windowClients) => {
      // Check if there is already a window/tab open with the target URL
      for (let i = 0; i < windowClients.length; i++) {
        let client = windowClients[i];
        // If so, just focus it.
        if (client.url === url && "focus" in client) {
          return client.focus();
        }
      }
      // If not, then open the target URL in a new window/tab.
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});
