import type {
  GeneratedPoster,
  GenerationHistoryItem,
  UserSettings,
} from '../../types/inspira';

const DB_NAME = 'inspira_ai_local_db';
const DB_VERSION = 1;
const POSTERS_STORE = 'posters';
const SETTINGS_STORAGE_KEY = 'inspira_ai_settings_v1';
const HISTORY_STORAGE_KEY = 'inspira_ai_history_v1';

export const DEFAULT_USER_SETTINGS: UserSettings = {
  defaultImageModel: 'gemini-3-pro-image',
  defaultAspectRatio: '4:3',
  defaultResolution: '2K',
  enableAdvancedPromptMode: false,
  autoSaveToCollection: true,
};

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB tidak tersedia pada peramban ini.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(POSTERS_STORE)) {
        const store = db.createObjectStore(POSTERS_STORE, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error('Gagal membuka penyimpanan lokal.'));
  });
}

export async function getAllSavedPosters(): Promise<GeneratedPoster[]> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(POSTERS_STORE, 'readonly');
      const store = tx.objectStore(POSTERS_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as GeneratedPoster[]) || [];
        items.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function savePosterToDb(poster: GeneratedPoster): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(POSTERS_STORE, 'readwrite');
    tx.objectStore(POSTERS_STORE).put(poster);
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(tx.error || new Error('Gagal menyimpan poster ke koleksi lokal.'));
  });
}

export async function deletePosterFromDb(id: string): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(POSTERS_STORE, 'readwrite');
    tx.objectStore(POSTERS_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(tx.error || new Error('Gagal menghapus poster dari koleksi.'));
  });
}

export async function clearAllPostersFromDb(): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(POSTERS_STORE, 'readwrite');
    tx.objectStore(POSTERS_STORE).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(tx.error || new Error('Gagal mengosongkan koleksi lokal.'));
  });
}

export function loadUserSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_USER_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      ...DEFAULT_USER_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_USER_SETTINGS;
  }
}

export function saveUserSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadGenerationHistory(): GenerationHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GenerationHistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function saveGenerationHistory(items: GenerationHistoryItem[]): void {
  try {
    localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(items.slice(0, 80)),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function clearGenerationHistory(): void {
  try {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
