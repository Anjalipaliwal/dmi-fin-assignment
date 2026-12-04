// Credit score for the selected loan. Draws a semicircle from 300 to 900.
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-credit-score',
  templateUrl: './credit-score.html',
  styleUrl: './credit-score.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreditScore {
  readonly score = input.required<number>();

  // Unfilled part of the arc. 100 is an empty score of 300, 0 is a full score of 900.
  protected readonly unfilled = computed(() => {
    const score = Math.min(900, Math.max(300, this.score()));
    return 100 - ((score - 300) / 600) * 100;
  });
  // Label and colour band for the score.
  protected band = computed(() => {
    const score = this.score();
    if (score < 580) return { label: 'Poor', tone: 'poor' };
    if (score < 670) return { label: 'Fair', tone: 'fair' };
    if (score < 740) return { label: 'Good', tone: 'good' };
    if (score < 800) return { label: 'Very good', tone: 'very-good' };
    return { label: 'Excellent', tone: 'excellent' };
  });
}
