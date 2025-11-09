import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, "data"); // always ./server/data
console.log("[jsonStore] DATA_DIR =", DATA_DIR);

async function ensureDir() {
  await mkdir(DATA_DIR, { recursive: true });
}

async function readJson<T>(file: string): Promise<T[]> {
  await ensureDir();
  try {
    const buf = await readFile(path.join(DATA_DIR, file), "utf8");
    return JSON.parse(buf) as T[];
  } catch {
    return [];
  }
}

async function atomicWrite(filePath: string, data: string) {
  const tmp = `${filePath}.tmp`;
  await writeFile(tmp, data, "utf8");
  await rename(tmp, filePath);
}

async function writeJson<T>(file: string, data: T[]) {
  await ensureDir();
  const full = path.join(DATA_DIR, file);
  console.log("[jsonStore] write ->", full);
  await atomicWrite(full, JSON.stringify(data, null, 2));
}

export function openJsonStore<T extends { id: string }>(name: string) {
  const file = `${name}.json`;
  return {
    async all(): Promise<T[]> {
      return readJson<T>(file);
    },
    async get(id: string): Promise<T | undefined> {
      const list = await readJson<T>(file);
      return list.find((x) => x.id === id);
    },
    async upsert(item: T): Promise<T> {
      const list = await readJson<T>(file);
      const idx = list.findIndex((x) => x.id === item.id);
      if (idx >= 0) list[idx] = item;
      else list.push(item);
      await writeJson(file, list);
      return item;
    },
    async replaceAll(list: T[]) {
      await writeJson(file, list);
    },
    async remove(id: string) {
      const list = await readJson<T>(file);
      await writeJson(file, list.filter((x) => x.id !== id));
    },
  };
}