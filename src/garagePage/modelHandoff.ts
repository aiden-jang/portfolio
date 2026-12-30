const key = 'garage:selected-model';
const ttl = 120000;

type Entry = { token: string; file: string; bytes: ArrayBuffer };
function access(apply: (slot: IDBObjectStore) => void, failed?: () => void) {
  const request = indexedDB.open(key, 1);
  request.onerror = request.onblocked = () => failed?.();
  request.onupgradeneeded = () => request.result.createObjectStore('models');
  request.onsuccess = () => {
    const db = request.result;
    try {
      const transaction = db.transaction('models', 'readwrite');
      transaction.onabort = () => failed?.();
      apply(transaction.objectStore('models'));
    } catch {
      failed?.();
    } finally {
      db.close();
    }
  };
}

// Large GLBs can exceed the HTTP cache's per-entry limit. Only the most recent
// selection gets a slot. A different tab or a stale visit always falls back to HTTP.
export function saveSelection(file: string, bytes: ArrayBuffer) {
  try {
    const time = Date.now();
    const token = String(performance.timeOrigin) + ':' + time;
    access((slot) => {
      slot.put({ token, file, bytes }, 'selected');
      slot.transaction.oncomplete = () => {
        try {
          sessionStorage.setItem(key, JSON.stringify({ token, file, time }));
          setTimeout(() => expire(token), ttl);
        } catch {
          // Browsing modes without storage still use the normal model loader.
        }
      };
    });
  } catch {
    // Storage is optional.
  }
}

function expire(token: string) {
  try {
    access((slot) => {
      const read = slot.get('selected');
      read.onsuccess = () => {
        if (read.result?.token === token) slot.delete('selected');
      };
    });
  } catch {
    // Storage access may have changed.
  }
}

export function takeSelection(file: string): Promise<ArrayBuffer | undefined> {
  return new Promise((resolve) => {
    try {
      const hint = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (!hint || hint.file !== file || Date.now() - hint.time > ttl) return resolve(undefined);
      sessionStorage.removeItem(key);
      const timer = setTimeout(() => resolve(undefined), 350);
      access(
        (slot) => {
          const read = slot.get('selected');
          read.onsuccess = () => {
            clearTimeout(timer);
            const entry: Entry | undefined = read.result;
            if (!entry || entry.token !== hint.token || entry.file !== file)
              return resolve(undefined);
            slot.delete('selected');
            resolve(entry.bytes instanceof ArrayBuffer ? entry.bytes : undefined);
          };
        },
        () => {
          clearTimeout(timer);
          resolve(undefined);
        },
      );
    } catch {
      resolve(undefined);
    }
  });
}
