import { describe, expect, it } from 'vitest';
import { loadErrorMessage } from './load-error';

describe('load error', () => {
  it('uses a plain sentence and leaves the status code off the screen', () => {
    expect(loadErrorMessage('Applications')).toBe('Applications could not be loaded. Try again.');
    expect(loadErrorMessage('Leads')).not.toMatch(/\d/);
  });
});
