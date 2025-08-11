// Service Worker for English Pronunciation Tool PWA
// Version: 1.0.0

const CACHE_NAME = 'pronunciation-tool-v1-0-0';
const STATIC_CACHE = 'pronunciation-static-v1';
const DYNAMIC_CACHE = 'pronunciation-dynamic-v1';
const AUDIO_CACHE = 'pronunciation-audio-v1';

// Files to cache on install
const STATIC_ASSETS = [
  './',
  './index.html',
  './pronunciation.css',
  './pronunciation.js',
  './manifest.json',
  './src/css/pronunciation.css',
  './src/js/pronunciation.js',
  './src/i18n/i18n.js',
  './src/i18n/en.json',
  './src/i18n/zh.json',
  './examples/sample-data.js',
  // External dependencies
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css'
];

// Audio API URLs to cache
const AUDIO_API_PATTERNS = [
  /^https:\/\/dict\.youdao\.com\/dictvoice\?.*/
];

// Install event - cache static assets
self.addEventListener('install', event => {
  console.log('Service Worker: Installing...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => {
        console.log('Service Worker: Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log('Service Worker: Static assets cached');
        return self.skipWaiting(); // Activate immediately
      })
      .catch(error => {
        console.error('Service Worker: Failed to cache static assets', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  console.log('Service Worker: Activating...');
  
  event.waitUntil(
    caches.keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames
            .filter(cacheName => {
              // Delete old cache versions
              return cacheName.startsWith('pronunciation-') && 
                     cacheName !== STATIC_CACHE && 
                     cacheName !== DYNAMIC_CACHE && 
                     cacheName !== AUDIO_CACHE;
            })
            .map(cacheName => {
              console.log('Service Worker: Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            })
        );
      })
      .then(() => {
        console.log('Service Worker: Activated');
        return self.clients.claim(); // Take control of all pages
      })
  );
});

// Fetch event - handle network requests
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Handle different types of requests
  if (isStaticAsset(request)) {
    event.respondWith(handleStaticAsset(request));
  } else if (isAudioRequest(request)) {
    event.respondWith(handleAudioRequest(request));
  } else if (isAPIRequest(request)) {
    event.respondWith(handleAPIRequest(request));
  } else {
    event.respondWith(handleDynamicRequest(request));
  }
});

// Check if request is for a static asset
function isStaticAsset(request) {
  const url = new URL(request.url);
  return STATIC_ASSETS.some(asset => {
    if (asset.startsWith('http')) {
      return url.href === asset;
    }
    return url.pathname.endsWith(asset) || url.pathname === asset;
  });
}

// Check if request is for audio pronunciation
function isAudioRequest(request) {
  return AUDIO_API_PATTERNS.some(pattern => pattern.test(request.url));
}

// Check if request is an API call
function isAPIRequest(request) {
  const url = new URL(request.url);
  return url.hostname !== location.hostname;
}

// Handle static asset requests - Cache First strategy
async function handleStaticAsset(request) {
  try {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      console.log('Service Worker: Serving from cache:', request.url);
      return cachedResponse;
    }
    
    const networkResponse = await fetch(request);
    
    // Cache the response for future use
    const cache = await caches.open(STATIC_CACHE);
    cache.put(request, networkResponse.clone());
    
    console.log('Service Worker: Cached new static asset:', request.url);
    return networkResponse;
  } catch (error) {
    console.error('Service Worker: Failed to handle static asset:', error);
    
    // Fallback for HTML requests
    if (request.destination === 'document') {
      const cache = await caches.open(STATIC_CACHE);
      return await cache.match('./index.html');
    }
    
    throw error;
  }
}

// Handle audio requests - Cache First with expiration
async function handleAudioRequest(request) {
  try {
    const cache = await caches.open(AUDIO_CACHE);
    const cachedResponse = await cache.match(request);
    
    // Check if cached audio is still fresh (24 hours)
    if (cachedResponse) {
      const cachedDate = new Date(cachedResponse.headers.get('date'));
      const now = new Date();
      const hoursDiff = (now - cachedDate) / (1000 * 60 * 60);
      
      if (hoursDiff < 24) {
        console.log('Service Worker: Serving audio from cache:', request.url);
        return cachedResponse;
      } else {
        // Remove expired cache
        cache.delete(request);
      }
    }
    
    // Fetch from network
    const networkResponse = await fetch(request);
    
    // Cache successful audio responses
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
      console.log('Service Worker: Cached audio:', request.url);
    }
    
    return networkResponse;
  } catch (error) {
    console.error('Service Worker: Audio request failed:', error);
    
    // Try to return cached version as fallback
    const cache = await caches.open(AUDIO_CACHE);
    const cachedResponse = await cache.match(request);
    if (cachedResponse) {
      console.log('Service Worker: Serving stale audio from cache:', request.url);
      return cachedResponse;
    }
    
    throw error;
  }
}

// Handle API requests - Network First strategy
async function handleAPIRequest(request) {
  try {
    const networkResponse = await fetch(request);
    
    // Cache successful API responses for offline fallback
    if (networkResponse.ok) {
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.error('Service Worker: API request failed:', error);
    
    // Try cached version
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      console.log('Service Worker: Serving API response from cache:', request.url);
      return cachedResponse;
    }
    
    throw error;
  }
}

// Handle dynamic requests - Network First with cache fallback
async function handleDynamicRequest(request) {
  try {
    const networkResponse = await fetch(request);
    
    // Cache successful responses
    if (networkResponse.ok) {
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    // Try cached version
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      console.log('Service Worker: Serving from cache:', request.url);
      return cachedResponse;
    }
    
    // Ultimate fallback for navigation requests
    if (request.mode === 'navigate') {
      const cache = await caches.open(STATIC_CACHE);
      return await cache.match('./index.html');
    }
    
    throw error;
  }
}

// Handle background sync for offline actions
self.addEventListener('sync', event => {
  console.log('Service Worker: Background sync triggered:', event.tag);
  
  if (event.tag === 'pronunciation-sync') {
    event.waitUntil(syncPronunciationData());
  }
});

// Background sync implementation
async function syncPronunciationData() {
  try {
    // Get pending sync data from IndexedDB or localStorage
    const pendingData = await getPendingSyncData();
    
    if (pendingData.length > 0) {
      console.log('Service Worker: Syncing', pendingData.length, 'items');
      
      // Process each pending item
      for (const item of pendingData) {
        await processSyncItem(item);
      }
      
      // Clear pending data
      await clearPendingSyncData();
      
      // Notify clients about successful sync
      await notifyClients('syncComplete', { count: pendingData.length });
    }
  } catch (error) {
    console.error('Service Worker: Sync failed:', error);
  }
}

// Message handling for communication with main app
self.addEventListener('message', event => {
  const { type, data } = event.data;
  
  switch (type) {
    case 'SKIP_WAITING':
      self.skipWaiting();
      break;
      
    case 'GET_CACHE_SIZE':
      getCacheSize().then(size => {
        event.ports[0].postMessage({ size });
      });
      break;
      
    case 'CLEAR_CACHE':
      clearAllCaches().then(() => {
        event.ports[0].postMessage({ success: true });
      });
      break;
      
    case 'CACHE_AUDIO':
      cacheAudio(data.word, data.accent).then(success => {
        event.ports[0].postMessage({ success });
      });
      break;
      
    default:
      console.log('Service Worker: Unknown message type:', type);
  }
});

// Utility functions

async function getPendingSyncData() {
  // Implementation would use IndexedDB or localStorage
  // For now, return empty array
  return [];
}

async function processSyncItem(item) {
  // Implementation would process individual sync items
  console.log('Processing sync item:', item);
}

async function clearPendingSyncData() {
  // Implementation would clear pending data
  console.log('Clearing pending sync data');
}

async function notifyClients(type, data) {
  const clients = await self.clients.matchAll();
  clients.forEach(client => {
    client.postMessage({ type, data });
  });
}

async function getCacheSize() {
  let totalSize = 0;
  const cacheNames = [STATIC_CACHE, DYNAMIC_CACHE, AUDIO_CACHE];
  
  for (const cacheName of cacheNames) {
    try {
      const cache = await caches.open(cacheName);
      const requests = await cache.keys();
      
      for (const request of requests) {
        const response = await cache.match(request);
        if (response) {
          const blob = await response.blob();
          totalSize += blob.size;
        }
      }
    } catch (error) {
      console.error('Error calculating cache size:', error);
    }
  }
  
  return totalSize;
}

async function clearAllCaches() {
  const cacheNames = await caches.keys();
  return Promise.all(
    cacheNames.map(cacheName => {
      if (cacheName.startsWith('pronunciation-')) {
        console.log('Clearing cache:', cacheName);
        return caches.delete(cacheName);
      }
    })
  );
}

async function cacheAudio(word, accent = '1') {
  try {
    const audioUrl = `https://dict.youdao.com/dictvoice?type=${accent}&audio=${encodeURIComponent(word)}`;
    const cache = await caches.open(AUDIO_CACHE);
    
    const response = await fetch(audioUrl);
    if (response.ok) {
      await cache.put(audioUrl, response);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Failed to cache audio:', error);
    return false;
  }
}

// Log service worker lifecycle
console.log('Service Worker: Script loaded');

// Handle service worker updates
self.addEventListener('controllerchange', () => {
  console.log('Service Worker: Controller changed, reloading page');
  window.location.reload();
});