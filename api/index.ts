import type { Request, Response } from 'express';
import { app, ensureDbReady } from '../server.ts';

export default async function handler(req: Request, res: Response) {
  try {
    await ensureDbReady();
    return app(req, res);
  } catch (err) {
    console.error('Vercel API handler error:', err);
    return res.status(500).json({ error: 'Server failed to initialize. Please try again.' });
  }
}
