import { profile } from "../game/progress";
let db: IDBDatabase;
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
    Object.assign(profile, JSON.parse(localStorage.progress || "{}"));
  }
}
export function save() {
  if (db)
    db.transaction("save", "readwrite")
      .objectStore("save")
      .put(profile, "profile");
  else localStorage.progress = JSON.stringify(profile);
}
