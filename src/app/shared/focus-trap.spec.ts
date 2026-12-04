// Tab wraps inside the dialog instead of leaving it.
import { trapTab } from './focus-trap';

describe('focus trap', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('wraps Tab from the last control back to the first', () => {
    document.body.innerHTML = '<div id="box"><button id="a">A</button><button id="b">B</button></div>';
    const box = document.getElementById('box');
    document.getElementById('b')?.focus();
    const event = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });
    trapTab(event, box);
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement?.id).toBe('a');
  });
});
