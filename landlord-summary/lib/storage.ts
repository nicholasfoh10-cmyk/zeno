import fs from "node:fs/promises";
import path from "node:path";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export async function ensureUploadsDir() {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

export async function saveFile(file: File, filename: string): Promise<string> {
  await ensureUploadsDir();
  const arrayBuffer = await file.arrayBuffer();
  const filePath = path.join(UPLOAD_DIR, filename);
  await fs.writeFile(filePath, new Uint8Array(arrayBuffer));
  return filePath;
}
