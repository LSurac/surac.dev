import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** One entry of a `ui-timeline`: a career station or an education entry. */
export interface TimelineEntry {
  readonly id: number;
  readonly period: string;
  readonly title: string;
  readonly organisation: string;
  readonly location?: string | null;
  readonly summary?: string | null;
  readonly bullets: readonly string[];
  readonly detail?: string | null;
}

/**
 * The career timeline: a date column and the entry. Only the first entry, the current one, shows its
 * bullets; the others fold them behind `bulletsLabel` and keep summary and stack line visible, so the
 * longest section of the site stays scannable (docs/design.md). Folding is native `details`, so it
 * works without JavaScript.
 */
@Component({
  selector: 'ui-timeline',
  templateUrl: './timeline.html',
  styleUrl: './timeline.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiTimeline {
  readonly label = input.required<string>();
  /** Names the foldable bullets; only needed when an entry has some. */
  readonly bulletsLabel = input('');
  readonly entries = input.required<readonly TimelineEntry[]>();
}
