import { promises as fs } from "fs";
import path from "path";

export type SavedFile = { path: string; url: string; filename: string };

export async function ensureUploadsDir(): Promise<string> {
  const dir = path.join(process.cwd(), "uploads");
  await fs.mkdir(dir, { recursive: true });
  return dir;
}

export async function saveFileFromBlob(file: File): Promise<SavedFile> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const uploadsDir = await ensureUploadsDir();
  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const filepath = path.join(uploadsDir, safeName);
  await fs.writeFile(filepath, buffer);
  return { path: filepath, url: `/uploads/${safeName}`, filename: safeName };
}
