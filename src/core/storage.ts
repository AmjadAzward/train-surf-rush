import { profile } from "../game/progress";
import { storedObject, writeLocal } from "./local";
let db: IDBDatabase | undefined;
export async function restore() {
  try {
    await new Promise<void>((resolve, reject) => {
      const open = indexedDB.open("island-line", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("save");
      open.onerror = reject;
      open.onsuccess = () => {
        db = open.result;
        const req = db.transaction("save").objectStore("save").get("profile");
        req.onsuccess = () => {
          Object.assign(profile, req.result);
          resolve();
        };
        req.onerror = reject;
      };
    });
  } catch {
    db = undefined;
    Object.assign(profile, storedObject("progress"));
  }
}
export function save(complete?: () => void) {
  if (db) {
    const tx = db.transaction("save", "readwrite");
    if (complete) tx.oncomplete = complete;
    tx.objectStore("save").put(profile, "profile");
  } else {
    if (writeLocal("progress", JSON.stringify(profile))) complete?.();
    else if (complete) throw Error("Save unavailable");
  }
}
