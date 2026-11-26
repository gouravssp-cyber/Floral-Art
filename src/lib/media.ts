import "server-only";
import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { AppError } from "@/lib/errors";

/**
 * Admin uploads are stored on disk outside /public (Next only serves /public files present at build time)
 * and served by app/media/[...path]/route.ts. On Hostinger, point UPLOAD_DIR at a persistent folder.
 */
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR ?? path.join(process.cwd(), "uploads"));

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, { ext: string; magic: (b: Buffer) => boolean }> = {
  "image/jpeg": { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/png": { ext: "png", magic: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  "image/webp": { ext: "webp", magic: (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP" },
};

/** Saves an uploaded product image and returns its public URL (/media/products/…). */
export async function saveProductImage(file: File): Promise<string> {
  const type = TYPES[file.type];
  if (!type) throw new AppError("Photos must be JPG, PNG or WebP.", 422, "BAD_IMAGE");
  if (file.size > MAX_BYTES) throw new AppError("Each photo must be under 5 MB.", 422, "IMAGE_TOO_LARGE");
  const buf = Buffer.from(await file.arrayBuffer());
  if (!type.magic(buf)) throw new AppError("That file doesn't look like a valid image.", 422, "BAD_IMAGE");

  const dir = path.join(UPLOAD_DIR, "products");
  await mkdir(dir, { recursive: true });
  const name = `${crypto.randomBytes(12).toString("hex")}.${type.ext}`;
  await writeFile(path.join(dir, name), buf);
  return `/media/products/${name}`;
}
