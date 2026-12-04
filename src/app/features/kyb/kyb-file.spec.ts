// Checks the KYB file rules without opening the screen.
import { describe, expect, it } from 'vitest';
import { uploadError, MAX_FILE_BYTES } from './kyb-file';

describe('KYB file rules', () => {
  it('accepts a pdf, png, or jpeg within 2.5 MB', () => {
    expect(uploadError({ name: 'gst.pdf', size: 190_300, type: 'application/pdf' })).toBeNull();
    expect(uploadError({ name: 'photo.PNG', size: 20_000, type: 'image/png' })).toBeNull();
    expect(uploadError({ name: 'scan.jpg', size: MAX_FILE_BYTES, type: '' })).toBeNull();
  });

  it('rejects the wrong type and anything over the limit', () => {
    expect(uploadError({ name: 'sheet.docx', size: 1000, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })).toMatch(/JPG/);
    expect(uploadError({ name: 'big.pdf', size: MAX_FILE_BYTES + 1, type: 'application/pdf' })).toMatch(/2\.5 MB/);
  });
});
