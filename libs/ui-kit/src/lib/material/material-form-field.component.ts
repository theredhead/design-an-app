import { Component, input } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ThemePalette } from '@angular/material/core';

// Wraps MatFormField to centralize configuration and imports.
@Component({
  selector: 'material-form-field',
  standalone: true,
  imports: [MatFormFieldModule],
  template: `
    <mat-form-field
      [appearance]="appearance()"
      [floatLabel]="floatLabel()"
      [hideRequiredMarker]="hideRequiredMarker()"
      [subscriptSizing]="subscriptSizing()"
      [color]="color()"
    >
      @if (label()) {
      <mat-label>{{ label() }}</mat-label>
      }
      <ng-content />
    </mat-form-field>
  `,
})
export class MaterialFormFieldComponent {
  readonly appearance = input<'fill' | 'outline'>('fill');
  readonly floatLabel = input<'auto' | 'always'>('auto');
  readonly hideRequiredMarker = input(false);
  readonly subscriptSizing = input<'fixed' | 'dynamic'>('fixed');
  readonly color = input<ThemePalette | undefined>(undefined);
  readonly label = input<string | null>(null);
}
