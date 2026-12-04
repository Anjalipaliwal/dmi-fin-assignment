// Yes/no dialog. The page decides what Confirm and Cancel do.
import { afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, input, output } from '@angular/core';
import { trapTab } from '../focus-trap';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialog {
  readonly title = input.required<string>();
  readonly body = input.required<string>();
  readonly confirmLabel = input('Confirm');
  readonly confirmed = output<void>();
  readonly dismissed = output<void>();

  // Focuses Cancel and keeps Tab inside this dialog while it is open.
  constructor() {
    const host = inject(ElementRef<HTMLElement>);
    const onKey = (event: KeyboardEvent) => trapTab(event, host.nativeElement.querySelector('.dialog'));
    document.addEventListener('keydown', onKey);
    inject(DestroyRef).onDestroy(() => document.removeEventListener('keydown', onKey));
    afterNextRender(() => host.nativeElement.querySelector('[data-autofocus]')?.focus());
  }
}
