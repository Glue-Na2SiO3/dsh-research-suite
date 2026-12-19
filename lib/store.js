import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fail } from './errors.js';

const lockTails = new Map();

export async function withFileLock(key, operation) {
  const previous = lockTails.get(key) || Promise.resolve();
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const next = previous.then(() => gate);
  lockTails.set(key, next);
  await previous;
  try {
    return await operation();
  } finally {
    release();
    if (lockTails.get(key) === next) lockTails.delete(key);
  }
}

export async function readJsonFile(file, fallback) {
  let text;
  try {
    text = await readFile(file, 'utf8');
  } catch (error) {
    if (error?.code === 'ENOENT') return typeof fallback === 'function' ? fallback() : structuredClone(fallback);
    fail('STORE_READ_FAILED', `Could not read ${file}: ${error?.code || error?.message || 'unknown error'}.`);
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    fail('STORE_CORRUPT', `The JSON file is malformed: ${file}. Back it up and repair it before continuing.`, { cause: error });
  }
}

export async function writeJsonFile(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Date.now().toString(36)}.${Math.random().toString(16).slice(2)}.tmp`;
  try {
    await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
    await rename(temporary, file);
  } catch (error) {
    await rm(temporary, { force: true }).catch(() => {});
    if (error?.code === 'EPERM' || error?.code === 'EEXIST') {
      await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
      return;
    }
    fail('STORE_WRITE_FAILED', `Could not write ${file}: ${error?.code || error?.message || 'unknown error'}.`);
  }
}

export async function readTextFile(file, fallback = undefined) {
  try {
    return await readFile(file, 'utf8');
  } catch (error) {
    if (error?.code === 'ENOENT' && fallback !== undefined) return fallback;
    fail('STORE_READ_FAILED', `Could not read ${file}: ${error?.code || error?.message || 'unknown error'}.`);
  }
}

export async function appendLineFile(file, line) {
  await mkdir(path.dirname(file), { recursive: true });
  const previous = await readTextFile(file, '');
  await writeFile(file, `${previous}${previous && !previous.endsWith('\n') ? '\n' : ''}${line}\n`, 'utf8');
}

export function storeDir(root, name = '') {
  return path.join(root, '.research-suite', name);
}
