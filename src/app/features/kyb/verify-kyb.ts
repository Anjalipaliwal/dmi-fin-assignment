// KYB phone screen. Walks GST upload, the second-document question, and the done screen.
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatFileSize } from '../../shared/format';
import { uploadError, PickedFile } from './kyb-file';

type Screen = 'gst' | 'prompt' | 'second' | 'done';

const DOCUMENT_TYPES = [
  { id: 'urc', label: 'Udyam Registration Certificate (URC)' },
  { id: 'shop', label: 'Shop & Establishment Certificate' },
  { id: 'trade', label: 'Business/ Trade License' },
  { id: 'fssai', label: 'FSSAI' },
  { id: 'iec', label: 'Import Export Certificate' },
] as const;

type SecondDocumentType = (typeof DOCUMENT_TYPES)[number]['id'];

const STEP_LABELS = [
  'Basic details',
  'Loan offers',
  'Verify KYC',
  'Address & e-mandate',
  'Sign agreement',
] as const;

@Component({
  selector: 'app-verify-kyb',
  imports: [RouterLink],
  templateUrl: './verify-kyb.html',
  styleUrl: './verify-kyb.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VerifyKyb {
  protected readonly documentTypes = DOCUMENT_TYPES;
  protected readonly formatFileSize = formatFileSize;
  protected readonly screen = signal<Screen>('gst');
  protected readonly gstFile = signal<PickedFile | null>(null);
  protected readonly secondFile = signal<PickedFile | null>(null);
  protected readonly fileError = signal<string | null>(null);
  protected readonly typeMenuOpen = signal(false);
  protected readonly skippedSecondDocument = signal(false);
  protected readonly documentType = signal<SecondDocumentType>('urc');
  protected readonly documentNumber = signal('UDYAM-YY-02-1234567');

  // True when the second document has a number of at least 8 characters and a file.
  protected readonly secondDocumentReady = computed(
    () => this.documentNumber().length >= 8 && this.secondFile() !== null,
  );
  // Label shown on the document-type button.
  protected readonly documentTypeLabel = computed(() => {
    const id = this.documentType();
    return DOCUMENT_TYPES.find((item) => item.id === id)?.label ?? id;
  });
  // Stepper marks. Verify KYC stays current until the done screen, then the next step is current.
  protected readonly steps = computed(() => {
    const current = this.screen() === 'done' ? 3 : 2;
    return STEP_LABELS.map((label, index) => ({
      label,
      state: index < current ? 'done' : index === current ? 'current' : 'upcoming',
    }));
  });

  // Checks the chosen file and keeps it only when it is a JPG, PNG, or PDF up to 2.5 MB.
  protected onFile(event: Event, target: 'gst' | 'second'): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const problem = uploadError(file);
    if (problem) {
      this.fileError.set(problem);
      return;
    }
    this.fileError.set(null);
    const picked = { name: file.name, size: file.size };
    if (target === 'gst') this.gstFile.set(picked);
    else this.secondFile.set(picked);
  }

  // Leaves the GST screen for the second-document question.
  protected continueGst(): void {
    if (!this.gstFile()) return;
    this.screen.set('prompt');
  }

  // Opens the second-document form.
  protected uploadSecond(): void {
    this.skippedSecondDocument.set(false);
    this.fileError.set(null);
    this.screen.set('second');
  }

  // Finishes KYC without a second document.
  protected skipSecond(): void {
    this.skippedSecondDocument.set(true);
    this.screen.set('done');
  }

  // Finishes KYC after a valid second document.
  protected continueSecond(): void {
    if (!this.secondDocumentReady()) return;
    this.screen.set('done');
  }

  // Stores whatever was typed into the document number.
  protected onNumber(event: Event): void {
    this.documentNumber.set((event.target as HTMLInputElement).value);
  }

  // Chooses a second-document type and closes the menu.
  protected pickType(id: SecondDocumentType): void {
    this.documentType.set(id);
    this.typeMenuOpen.set(false);
  }

  // Clears the uploads and returns to the GST screen.
  protected restart(): void {
    this.screen.set('gst');
    this.gstFile.set(null);
    this.secondFile.set(null);
    this.fileError.set(null);
    this.skippedSecondDocument.set(false);
    this.typeMenuOpen.set(false);
    this.documentType.set('urc');
    this.documentNumber.set('UDYAM-YY-02-1234567');
  }
}
