import { LocalStorage } from 'node-localstorage';
import * as path from 'path';
import * as fs from 'fs';

const STORAGE_PATH = path.join(process.cwd(), '.data');

// Ensure storage directory exists
if (!fs.existsSync(STORAGE_PATH)) {
  fs.mkdirSync(STORAGE_PATH, { recursive: true });
}

const localStorage = new LocalStorage(STORAGE_PATH);

export interface StorageService {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
  clear(): void;
}

export const storageService: StorageService = {
  get<T>(key: string): T | null {
    const item = localStorage.getItem(key);
    if (item === null) {
      return null;
    }
    try {
      return JSON.parse(item) as T;
    } catch {
      return null;
    }
  },

  set<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  },

  remove(key: string): void {
    localStorage.removeItem(key);
  },

  clear(): void {
    localStorage.clear();
  }
};

export function createStorageService(storage: LocalStorage): StorageService {
  return {
    get<T>(key: string): T | null {
      const item = storage.getItem(key);
      if (item === null) {
        return null;
      }
      try {
        return JSON.parse(item) as T;
      } catch {
        return null;
      }
    },

    set<T>(key: string, value: T): void {
      storage.setItem(key, JSON.stringify(value));
    },

    remove(key: string): void {
      storage.removeItem(key);
    },

    clear(): void {
      storage.clear();
    }
  };
}
