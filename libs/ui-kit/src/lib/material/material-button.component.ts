import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { ThemePalette } from '@angular/material/core';

// Wrapps MatButton with a stable, project-owned API.
@Component({
  selector: 'material-button',
  standalone: true,
  imports: [MatButtonModule],
  template: `
    @if (variant() === 'icon') {
    <button
      mat-icon-button
      [color]="color()"
      [disabled]="disabled()"
      [disableRipple]="disableRipple()"
      [tabIndex]="tabIndex() ?? 0"
      [attr.type]="type()"
    >
      <ng-content />
    </button>
    } @else {
    <button
      mat-button
      [matButton]="appearance() || ''"
      [color]="color()"
      [disabled]="disabled()"
      [disableRipple]="disableRipple()"
      [tabIndex]="tabIndex() ?? 0"
      [attr.type]="type()"
    >
      <ng-content />
    </button>
    }
  `,
})
export class MaterialButtonComponent {
  // Matches MatButtonAppearance
  readonly appearance = input<
    'text' | 'filled' | 'elevated' | 'outlined' | 'tonal' | '' | null
  >(null);
  readonly variant = input<'standard' | 'icon'>('standard');
  readonly color = input<ThemePalette | undefined>(undefined);
  readonly disabled = input(false);
  readonly disableRipple = input(false);
  readonly tabIndex = input<number | null>(null);
  readonly type = input<'button' | 'submit' | 'reset'>('button');
}
