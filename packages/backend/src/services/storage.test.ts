import { LocalStorage } from 'node-localstorage';
import { createStorageService, StorageService } from './storage';
import * as fs from 'fs';
import * as path from 'path';

describe('StorageService', () => {
  let storage: StorageService;
  let localStorage: LocalStorage;
  const testStoragePath = path.join(process.cwd(), '.test-data');

  beforeEach(() => {
    if (fs.existsSync(testStoragePath)) {
      fs.rmSync(testStoragePath, { recursive: true });
    }
    fs.mkdirSync(testStoragePath, { recursive: true });
    localStorage = new LocalStorage(testStoragePath);
    storage = createStorageService(localStorage);
  });

  afterEach(() => {
    localStorage.clear();
    if (fs.existsSync(testStoragePath)) {
      fs.rmSync(testStoragePath, { recursive: true });
    }
  });

  describe('get', () => {
    it('should return null for non-existent key', () => {
      const result = storage.get('nonexistent');
      expect(result).toBeNull();
    });

    it('should return parsed JSON for existing key', () => {
      const data = { id: '1', name: 'Test' };
      localStorage.setItem('test', JSON.stringify(data));

      const result = storage.get<typeof data>('test');
      expect(result).toEqual(data);
    });

    it('should return null for invalid JSON', () => {
      localStorage.setItem('invalid', 'not valid json{');

      const result = storage.get('invalid');
      expect(result).toBeNull();
    });
  });

  describe('set', () => {
    it('should store value as JSON string', () => {
      const data = { id: '1', name: 'Test' };
      storage.set('test', data);

      const stored = localStorage.getItem('test');
      expect(stored).toBe(JSON.stringify(data));
    });

    it('should handle arrays', () => {
      const data = [1, 2, 3];
      storage.set('array', data);

      const result = storage.get<number[]>('array');
      expect(result).toEqual([1, 2, 3]);
    });

    it('should handle primitive values', () => {
      storage.set('string', 'hello');
      storage.set('number', 42);
      storage.set('boolean', true);

      expect(storage.get('string')).toBe('hello');
      expect(storage.get('number')).toBe(42);
      expect(storage.get('boolean')).toBe(true);
    });
  });

  describe('remove', () => {
    it('should remove existing key', () => {
      storage.set('test', 'value');
      expect(storage.get('test')).toBe('value');

      storage.remove('test');
      expect(storage.get('test')).toBeNull();
    });

    it('should not throw for non-existent key', () => {
      expect(() => storage.remove('nonexistent')).not.toThrow();
    });
  });

  describe('clear', () => {
    it('should remove all keys', () => {
      storage.set('key1', 'value1');
      storage.set('key2', 'value2');

      storage.clear();

      expect(storage.get('key1')).toBeNull();
      expect(storage.get('key2')).toBeNull();
    });
  });
});
