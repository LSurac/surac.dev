import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The title that opens a section, an `h2` for the document outline, numbered where the sections of
 * a page are counted. On wide screens it stands in its own column and stays in view while the
 * section scrolls (docs/design.md). An address like `#projekte` belongs to the section element, not
 * to this title: a sticky element is a moving scroll target.
 */
@Component({
  selector: 'ui-section-heading',
  templateUrl: './section-heading.html',
  styleUrl: './section-heading.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiSectionHeading {
  readonly number = input<string | null>(null);
  readonly title = input.required<string>();
}
