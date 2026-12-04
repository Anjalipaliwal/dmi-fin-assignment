// The text typed in the header search. The dashboard reads it; the header does not know about leads.
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class HeaderSearch {
  readonly searchText = signal('');
}
