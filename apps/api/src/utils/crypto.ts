import { nanoid } from 'nanoid';

export function generateProjectId(): string {
  return nanoid();
}

export function generateVersionId(): string {
  return nanoid(16);
}

export function generateMessageId(): string {
  return nanoid(12);
}

export function generateTransactionId(): string {
  return nanoid(16);
}

export function generateExportId(): string {
  return nanoid(16);
}
