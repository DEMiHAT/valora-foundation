import "server-only";
import { writeFile, readFile, mkdir } from "node:fs/promises";
import path from "node:path";
// Files are kept on local disk next to the state store. On a serverless
// deployment (Vercel) this does not persist across instances — production
// use needs object storage (S3 / Supabase Storage) behind the same two
// functions below.
const dir = path.join(process.cwd(), ".data", "uploads");
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const ALLOWED_MIMETYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
  "text/plain",
];
export async function saveUploadBytes(id: string, bytes: Buffer) {
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, id), bytes, { mode: 0o600 });
}
export async function readUploadBytes(id: string) {
  return readFile(path.join(dir, id));
}
