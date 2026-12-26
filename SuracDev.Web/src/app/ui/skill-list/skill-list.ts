import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** One skill: a technology, since when, and an optional qualifier. Never a level. */
export interface SkillItem {
  readonly name: string;
  readonly sinceYear?: number | null;
  readonly qualifier?: string | null;
}

/** One row of `ui-skill-list`: an area and its skills. */
export interface SkillGroup {
  readonly id: number;
  readonly name: string;
  readonly skills: readonly SkillItem[];
}

/** One row per area with its skills as running text, so all of them fit on one screen (docs/design.md). */
@Component({
  selector: 'ui-skill-list',
  templateUrl: './skill-list.html',
  styleUrl: './skill-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiSkillList {
  readonly groups = input.required<readonly SkillGroup[]>();
  readonly sinceLabel = input.required<string>();
}
