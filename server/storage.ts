import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { v2 as cloudinary } from 'cloudinary';
import nodemailer from 'nodemailer';

const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

const ALLOWED_EXTENSIONS: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

export async function uploadImageAsset(
  buffer: Buffer,
  mimeType: string,
  originalName: string
): Promise<{ url: string; fileName: string; provider: 'cloudinary' | 'local' }> {
  const ext = ALLOWED_EXTENSIONS[mimeType];
  if (!ext) {
    throw new Error('Only PNG, JPEG, WebP, and GIF images are supported.');
  }

  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME!.trim(),
      api_key: process.env.CLOUDINARY_API_KEY!.trim(),
      api_secret: process.env.CLOUDINARY_API_SECRET!.trim(),
      secure: true,
    });

    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'luxora',
          resource_type: 'image',
        },
        (error, uploadResult) => {
          if (error || !uploadResult) {
            return reject(error || new Error('Cloudinary upload failed.'));
          }
          resolve({
            secure_url: uploadResult.secure_url,
            public_id: uploadResult.public_id,
          });
        }
      );
      stream.end(buffer);
    });

    return {
      url: result.secure_url,
      fileName: originalName || result.public_id,
      provider: 'cloudinary',
    };
  }

  if (process.env.VERCEL) {
    throw new Error(
      'Image uploads on Vercel require Cloudinary. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in Vercel Environment Variables.'
    );
  }

  // Local fallback confined strictly inside public/uploads
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const safeName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
  const resolvedPath = path.resolve(UPLOADS_DIR, safeName);
  if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid upload target path.');
  }
  await fs.promises.writeFile(resolvedPath, buffer);

  return {
    url: `/uploads/${safeName}`,
    fileName: originalName || safeName,
    provider: 'local',
  };
}

const ALLOWED_VIDEO_EXTENSIONS: Record<string, string> = {
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
  'video/ogg': '.ogv',
};

export async function uploadVideoAsset(
  buffer: Buffer,
  mimeType: string,
  originalName: string
): Promise<{ url: string; fileName: string; provider: 'cloudinary' | 'local' }> {
  const ext = ALLOWED_VIDEO_EXTENSIONS[mimeType];
  if (!ext) {
    throw new Error('Only MP4, WebM, MOV, and OGG short videos are supported.');
  }
  if (buffer.byteLength > 15 * 1024 * 1024) {
    throw new Error('Video must be 15 MB or smaller.');
  }

  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME!.trim(),
      api_key: process.env.CLOUDINARY_API_KEY!.trim(),
      api_secret: process.env.CLOUDINARY_API_SECRET!.trim(),
      secure: true,
    });

    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'luxora/videos',
          resource_type: 'video',
        },
        (error, uploadResult) => {
          if (error || !uploadResult) {
            return reject(error || new Error('Cloudinary video upload failed.'));
          }
          resolve({
            secure_url: uploadResult.secure_url,
            public_id: uploadResult.public_id,
          });
        }
      );
      stream.end(buffer);
    });

    return {
      url: result.secure_url,
      fileName: originalName || result.public_id,
      provider: 'cloudinary',
    };
  }

  if (process.env.VERCEL) {
    throw new Error(
      'Video uploads on Vercel require Cloudinary. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in Vercel Environment Variables.'
    );
  }

  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const safeName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
  const resolvedPath = path.resolve(UPLOADS_DIR, safeName);
  if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid upload target path.');
  }
  await fs.promises.writeFile(resolvedPath, buffer);

  return {
    url: `/uploads/${safeName}`,
    fileName: originalName || safeName,
    provider: 'local',
  };
}

export async function sendMailIfConfigured(options: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<{ sent: boolean }> {
  if (!isSmtpConfigured()) {
    return { sent: false };
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST!.trim(),
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER!.trim(),
      pass: process.env.SMTP_PASS!.trim(),
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM?.trim() || 'Luxora <no-reply@luxora.store>',
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
  });

  return { sent: true };
}
