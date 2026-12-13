import type { Request, Response } from 'express';
import { createApp } from '../local-server';

let appPromise: ReturnType<typeof createApp> | undefined;

export default async function handler(req: Request, res: Response) {
  appPromise ??= createApp({ serverless: true });
  const app = await appPromise;
  app(req, res);
}
