# API Documentation

## English Pronunciation Tool - JavaScript API Reference

This document provides comprehensive API documentation for the English Pronunciation Tool, including all public methods, events, and configuration options.

## Table of Contents
- [PronunciationTool Class](#pronunciationtool-class)
- [Configuration Options](#configuration-options)
- [Public Methods](#public-methods)
- [Event System](#event-system)
- [Data Structures](#data-structures)
- [External APIs](#external-apis)
- [Browser Compatibility](#browser-compatibility)

## PronunciationTool Class

The main class that handles all pronunciation functionality.

### Constructor

```javascript
const app = new PronunciationTool(options = {});
```

#### Parameters
- `options` (Object, optional): Configuration options

#### Example
```javascript
const pronunciationApp = new PronunciationTool({
  autoPlay: false,
  defaultAccent: '0', // American English
  batchInterval: 1.5,
  enableKeyboardShortcuts: true
});
```

### Properties

#### `audioPlayer`
- **Type**: `HTMLAudioElement`
- **Description**: The main audio element used for playback
- **Read-only**: Yes

#### `currentAudio`
- **Type**: `Audio|null`
- **Description**: Currently playing audio instance
- **Read-only**: Yes

#### `isPlaying`
- **Type**: `boolean`
- **Description**: Whether audio is currently playing
- **Read-only**: Yes

#### `isBatchPlaying`
- **Type**: `boolean`
- **Description**: Whether batch playback is active
- **Read-only**: Yes

#### `favorites`
- **Type**: `Array<FavoriteItem>`
- **Description**: Array of favorite words
- **Read-only**: Yes

#### `history`
- **Type**: `Array<HistoryItem>`
- **Description**: Array of pronunciation history
- **Read-only**: Yes

#### `settings`
- **Type**: `Object`
- **Description**: Current application settings
- **Read-only**: Yes

## Configuration Options

### Default Settings
```javascript
{
  autoPlay: true,           // Auto-play on input
  loopMode: false,          // Loop pronunciation
  batchInterval: 1,         // Seconds between batch items
  defaultSpeed: 1,          // Default playback speed
  theme: 'dark',            // UI theme
  maxHistoryItems: 100,     // Maximum history entries
  enableKeyboardShortcuts: true,
  enableVisualizer: true,
  defaultAccent: '1'        // British English
}
```

## Public Methods

### Audio Playback

#### `playAudio(word, accent, options)`
Plays pronunciation for a given word.

```javascript
await app.playAudio('hello', '1', {
  speed: 1.5,
  repeat: 2
});
```

**Parameters:**
- `word` (string): The word to pronounce
- `accent` (string): '1' for British, '0' for American
- `options` (Object, optional): Playback options
  - `speed` (number): Playback speed (0.5-2.0)
  - `repeat` (number): Repeat count (1-10)

**Returns:** `Promise<void>`

**Throws:** `Error` if audio fails to load

#### `playWord()`
Plays the word currently in the input field.

```javascript
app.playWord();
```

**Returns:** `void`

#### `stopAudio()`
Stops the currently playing audio.

```javascript
app.stopAudio();
```

**Returns:** `void`

### Favorites Management

#### `addToFavorites(word, accent)`
Adds a word to favorites.

```javascript
app.addToFavorites('pronunciation', '1');
```

**Parameters:**
- `word` (string, optional): Word to add (uses input if not provided)
- `accent` (string, optional): Accent type (uses current selection if not provided)

**Returns:** `boolean` - Success status

#### `removeFromFavorites(word)`
Removes a word from favorites.

```javascript
app.removeFromFavorites('pronunciation');
```

**Parameters:**
- `word` (string): Word to remove

**Returns:** `boolean` - Success status

#### `getFavorites()`
Gets all favorite words.

```javascript
const favorites = app.getFavorites();
```

**Returns:** `Array<FavoriteItem>`

#### `isFavorite(word)`
Checks if a word is in favorites.

```javascript
const isFav = app.isFavorite('hello');
```

**Parameters:**
- `word` (string): Word to check

**Returns:** `boolean`

### History Management

#### `addToHistory(word, accent)`
Adds a word to pronunciation history.

```javascript
app.addToHistory('example', '0');
```

**Parameters:**
- `word` (string): Word to add
- `accent` (string): Accent used

**Returns:** `void`

#### `clearHistory()`
Clears all pronunciation history.

```javascript
app.clearHistory();
```

**Returns:** `void`

#### `getHistory(limit)`
Gets pronunciation history.

```javascript
const recent = app.getHistory(10);
```

**Parameters:**
- `limit` (number, optional): Maximum items to return

**Returns:** `Array<HistoryItem>`

### Batch Operations

#### `playBatch(words, options)`
Plays multiple words in sequence.

```javascript
await app.playBatch(['hello', 'world', 'test'], {
  interval: 2,
  accent: '1'
});
```

**Parameters:**
- `words` (Array<string>): Words to play
- `options` (Object, optional): Batch options
  - `interval` (number): Seconds between words
  - `accent` (string): Accent to use
  - `addToHistory` (boolean): Whether to add to history

**Returns:** `Promise<void>`

#### `stopBatch()`
Stops batch playback.

```javascript
app.stopBatch();
```

**Returns:** `void`

### Data Management

#### `exportData(type)`
Exports application data.

```javascript
// Export favorites
const favoritesData = app.exportData('favorites');

// Export all data
const allData = app.exportData('all');
```

**Parameters:**
- `type` (string): 'favorites', 'history', or 'all'

**Returns:** `Object` - Exportable data structure

#### `importData(data)`
Imports application data.

```javascript
app.importData(importedData);
```

**Parameters:**
- `data` (Object): Data to import

**Returns:** `boolean` - Success status

**Throws:** `Error` if data format is invalid

#### `clearAllData()`
Clears all stored data.

```javascript
app.clearAllData();
```

**Returns:** `void`

### Settings

#### `updateSettings(newSettings)`
Updates application settings.

```javascript
app.updateSettings({
  autoPlay: false,
  batchInterval: 2
});
```

**Parameters:**
- `newSettings` (Object): Settings to update

**Returns:** `void`

#### `resetSettings()`
Resets settings to defaults.

```javascript
app.resetSettings();
```

**Returns:** `void`

### UI Methods

#### `showToast(message, type, duration)`
Shows a toast notification.

```javascript
app.showToast('播放成功', 'success', 3000);
```

**Parameters:**
- `message` (string): Message to display
- `type` (string): 'success', 'error', 'info', or 'warning'
- `duration` (number, optional): Display duration in ms (default: 3000)

**Returns:** `void`

#### `showVisualizer()`
Shows the audio visualizer.

```javascript
app.showVisualizer();
```

**Returns:** `void`

#### `hideVisualizer()`
Hides the audio visualizer.

```javascript
app.hideVisualizer();
```

**Returns:** `void`

## Event System

The PronunciationTool class extends EventTarget and emits various events.

### Event Types

#### `audiostart`
Fired when audio playback begins.

```javascript
app.addEventListener('audiostart', (event) => {
  console.log('Playing:', event.detail.word);
});
```

**Event Detail:**
- `word` (string): Word being played
- `accent` (string): Accent type
- `timestamp` (number): Event timestamp

#### `audioend`
Fired when audio playback ends.

```javascript
app.addEventListener('audioend', (event) => {
  console.log('Finished playing:', event.detail.word);
});
```

#### `audioeror`
Fired when audio playback fails.

```javascript
app.addEventListener('audioerror', (event) => {
  console.error('Playback failed:', event.detail.error);
});
```

#### `favoriteadded`
Fired when a word is added to favorites.

```javascript
app.addEventListener('favoriteadded', (event) => {
  console.log('Added to favorites:', event.detail.word);
});
```

#### `batchstart`
Fired when batch playback begins.

```javascript
app.addEventListener('batchstart', (event) => {
  console.log('Batch started:', event.detail.words.length, 'words');
});
```

#### `batchprogress`
Fired during batch playback progress.

```javascript
app.addEventListener('batchprogress', (event) => {
  const { current, total, word } = event.detail;
  console.log(`Progress: ${current}/${total} - ${word}`);
});
```

#### `batchcomplete`
Fired when batch playback completes.

```javascript
app.addEventListener('batchcomplete', () => {
  console.log('Batch playback completed');
});
```

## Data Structures

### FavoriteItem
```typescript
interface FavoriteItem {
  word: string;        // The favorited word
  accent: string;      // Accent used ('1' or '0')
  timestamp: number;   // When added (Unix timestamp)
  playCount?: number;  // How many times played
}
```

### HistoryItem
```typescript
interface HistoryItem {
  word: string;        // The word that was played
  accent: string;      // Accent used
  timestamp: number;   // When played
  duration?: number;   // Playback duration in ms
}
```

### Settings
```typescript
interface Settings {
  autoPlay: boolean;
  loopMode: boolean;
  batchInterval: number;
  defaultSpeed: number;
  theme: string;
  maxHistoryItems: number;
  enableKeyboardShortcuts: boolean;
  enableVisualizer: boolean;
  defaultAccent: string;
}
```

### ExportData
```typescript
interface ExportData {
  type: string;        // 'favorites', 'history', or 'all'
  version: string;     // App version
  timestamp: number;   // Export timestamp
  data: any;          // Actual data
}
```

## External APIs

### Youdao Dictionary API

The app uses the Youdao Dictionary API for pronunciation audio.

#### Endpoint
```
https://dict.youdao.com/dictvoice?type={accent}&audio={word}
```

#### Parameters
- `type`: Accent type ('1' for British, '0' for American)
- `audio`: The word to pronounce (URL encoded)

#### Example Usage
```javascript
const audioUrl = `https://dict.youdao.com/dictvoice?type=1&audio=${encodeURIComponent('hello')}`;
const audio = new Audio(audioUrl);
await audio.play();
```

#### Rate Limiting
- No official rate limits documented
- Recommended: Implement client-side throttling
- Avoid rapid-fire requests

#### Error Handling
```javascript
try {
  const audio = new Audio(audioUrl);
  await audio.play();
} catch (error) {
  if (error.name === 'NotAllowedError') {
    // Browser blocked autoplay
    showToast('请点击播放按钮', 'info');
  } else if (error.name === 'NotSupportedError') {
    // Audio format not supported
    showToast('不支持的音频格式', 'error');
  } else {
    // Network or other error
    showToast('播放失败，请检查网络连接', 'error');
  }
}
```

## Browser Compatibility

### Supported Browsers
- Chrome 60+
- Firefox 60+
- Safari 12+
- Edge 79+

### Required APIs
- **Audio API**: For pronunciation playback
- **localStorage**: For data persistence
- **Fetch API**: For HTTP requests (with polyfill for older browsers)
- **Clipboard API**: For copy functionality (optional)
- **Web Share API**: For native sharing (optional)

### Feature Detection
```javascript
// Check for required APIs
const hasAudio = typeof Audio !== 'undefined';
const hasLocalStorage = typeof localStorage !== 'undefined';
const hasClipboard = navigator.clipboard && navigator.clipboard.writeText;
const hasShare = navigator.share;

if (!hasAudio) {
  throw new Error('Audio API not supported');
}

if (!hasLocalStorage) {
  console.warn('localStorage not available, data will not persist');
}
```

### Polyfills
For older browsers, include these polyfills:

```html
<!-- Fetch polyfill -->
<script src="https://polyfill.io/v3/polyfill.min.js?features=fetch"></script>

<!-- Promise polyfill (IE) -->
<script src="https://polyfill.io/v3/polyfill.min.js?features=Promise"></script>
```

## Usage Examples

### Basic Usage
```javascript
// Initialize the app
const app = new PronunciationTool();

// Play a word
await app.playAudio('pronunciation', '1');

// Add to favorites
app.addToFavorites('pronunciation', '1');

// Batch play
await app.playBatch(['hello', 'world', 'goodbye']);
```

### Advanced Usage
```javascript
// Initialize with custom settings
const app = new PronunciationTool({
  autoPlay: false,
  batchInterval: 2,
  enableKeyboardShortcuts: false
});

// Listen for events
app.addEventListener('audiostart', (e) => {
  console.log(`Now playing: ${e.detail.word}`);
});

app.addEventListener('favoriteadded', (e) => {
  updateFavoritesList();
});

// Custom batch playback with progress tracking
app.addEventListener('batchprogress', (e) => {
  const progress = (e.detail.current / e.detail.total) * 100;
  updateProgressBar(progress);
});

// Export and import data
const exportedData = app.exportData('all');
localStorage.setItem('backup', JSON.stringify(exportedData));

// Later...
const backup = JSON.parse(localStorage.getItem('backup'));
app.importData(backup);
```

### Error Handling
```javascript
try {
  await app.playAudio('nonexistent-word', '1');
} catch (error) {
  if (error.message.includes('Network')) {
    app.showToast('网络错误，请检查连接', 'error');
  } else {
    app.showToast('播放失败', 'error');
  }
}
```

## Troubleshooting

### Common Issues

#### Audio Not Playing
1. Check browser autoplay policies
2. Verify network connectivity
3. Ensure HTTPS context for modern browsers

#### Data Not Persisting
1. Check localStorage availability
2. Verify storage quota limits
3. Handle private browsing mode

#### Performance Issues
1. Limit history size
2. Implement debouncing for user input
3. Optimize DOM updates

---

For more information, see the [Contributing Guide](CONTRIBUTING.md) or open an issue on GitHub.