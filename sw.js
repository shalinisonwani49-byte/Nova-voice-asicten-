const CACHE_NAME = 'gemini-advanced-assistant-v1';
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  '/metadata.json',
  '/vite.svg',
  '/index.tsx',
  '/App.tsx',
  '/hooks/useGeminiLive.ts',
  '/contexts/LanguageContext.tsx',
  '/translations.ts',
  '/components/AssistantIcon.tsx',
  '/components/CameraView.tsx',
  '/components/LanguageSelector.tsx',
  '/components/MapDisplay.tsx',
  '/components/PersonalitySelector.tsx',
  '/components/VoiceVisualizer.tsx',
  '/components/NotesDisplay.tsx',
  '/components/SmartLight.tsx',
  '/components/TimersDisplay.tsx',
  '/components/PhoneStatus.tsx',
  '/types.ts',
  '/utils/audioUtils.ts',
  '/utils/imageUtils.ts',
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(URLS_TO_CACHE);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request).then(
          response => {
            if (!response || response.status !== 200 || response.type === 'opaque') {
              return response;
            }
            const responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });

            return response;
          }
        );
      })
  );
});

self.addEventListener('activate', event => {
  self.clients.claim();
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});