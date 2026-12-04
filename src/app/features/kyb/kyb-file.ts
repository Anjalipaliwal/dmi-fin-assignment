// Rules for a KYB upload: JPG, PNG, or PDF, and at most 2.5 MB.
export const MAX_FILE_BYTES = 2.5 * 1024 * 1024;

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'pdf'];

export interface PickedFile {
  name: string;
  size: number;
}

// Returns an error sentence, or null when the file is allowed. A bad file does not clear a previous good one.
export function uploadError(file: { name: string; size: number; type: string }): string | null {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!ALLOWED_EXTENSIONS.includes(extension)) return 'Use a JPG, PNG, or PDF.';
  if (file.size > MAX_FILE_BYTES) return 'That file is over 2.5 MB.';
  return null;
}
