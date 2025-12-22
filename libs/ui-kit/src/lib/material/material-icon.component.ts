import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ThemePalette } from '@angular/material/core';

// Wraps MatIcon so consumers use a project-owned API surface.
@Component({
  selector: 'material-icon',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <mat-icon
      [svgIcon]="svgIcon()"
      [fontIcon]="fontIcon()"
      [fontSet]="fontSet()"
      [color]="color()"
      [inline]="inline()"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-hidden]="ariaHidden()"
    >
      {{ ligature() }}
    </mat-icon>
  `,
})
export class MaterialIconComponent {
  readonly svgIcon = input<string>('');
  readonly fontIcon = input<string>('');
  readonly fontSet = input<string>('');
  readonly ligature = input<string>('');
  readonly color = input<ThemePalette | undefined>(undefined);
  readonly inline = input(false);
  readonly ariaLabel = input<string>('');
  readonly ariaHidden = input(true);
}
