/**
 * Learn / training modules.
 */
import { Router, type Request, type Response } from 'express';
import { wordBank, grammarBank, listeningBank } from '../data/bank.js';

const router = Router();

router.get('/:module', (req: Request, res: Response): void => {
  const m = req.params.module;
  if (m === 'words') {
    res.json({ code: 0, data: wordBank, message: 'ok' });
    return;
  }
  if (m === 'grammar') {
    res.json({ code: 0, data: grammarBank, message: 'ok' });
    return;
  }
  if (m === 'listening') {
    res.json({ code: 0, data: listeningBank, message: 'ok' });
    return;
  }
  if (m === 'speaking') {
    // For speaking, we return the word bank as prompts to read aloud
    res.json({ code: 0, data: wordBank.slice(0, 6), message: 'ok' });
    return;
  }
  res.status(404).json({ code: 404, data: null, message: 'Module not found' });
});

export default router;
