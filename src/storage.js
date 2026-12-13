const DATABASE_NAME = "giftlove-local";
const DATABASE_VERSION = 1;
const STORE_NAME = "drafts";

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("Trình duyệt không hỗ trợ lưu trữ bản nháp."));
      return;
    }
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Không mở được kho bản nháp."));
  });
}

export async function saveDraft(draft) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put({ ...draft, savedAt: new Date().toISOString() });
    transaction.oncomplete = () => { database.close(); resolve(true); };
    transaction.onerror = () => { database.close(); reject(transaction.error ?? new Error("Không lưu được bản nháp.")); };
  });
}

export async function listDrafts() {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).getAll();
    request.onsuccess = () => {
      database.close();
      resolve((request.result ?? []).sort((a, b) => new Date(b.savedAt ?? 0) - new Date(a.savedAt ?? 0)));
    };
    request.onerror = () => { database.close(); reject(request.error ?? new Error("Không đọc được bản nháp.")); };
  });
}

export async function deleteDraft(id) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).delete(id);
    transaction.oncomplete = () => { database.close(); resolve(true); };
    transaction.onerror = () => { database.close(); reject(transaction.error ?? new Error("Không xóa được bản nháp.")); };
  });
}
