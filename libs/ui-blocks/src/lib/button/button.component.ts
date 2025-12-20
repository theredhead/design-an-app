import { Component } from '@angular/core';

/**
 * Button component for ui-blocks library
 */
@Component({
  selector: 'platform-button',
  standalone: true,
  template: `
    <button
      mat-raised-button
      [color]="color"
      [disabled]="disabled"
      [type]="type"
      (click)="onClick.emit($event)"
    >
      <ng-content></ng-content>
    </button>
  `,
  styles: [],
})
export class ButtonComponent {
  color: 'primary' | 'accent' | 'warn' = 'primary';
  disabled = false;
  type: 'button' | 'submit' | 'reset' = 'button';
  onClick = new EventEmitter<MouseEvent>();
}

import { EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'platform-button',
  standalone: true,
  imports: [MatButtonModule],
  template: `
    <button
      mat-raised-button
      [color]="color"
      [disabled]="disabled"
      [type]="type"
      (click)="onClick.emit($event)"
    >
      <ng-content></ng-content>
    </button>
  `,
  styles: [],
})
export class PlatformButtonComponent {
  @Input() color: 'primary' | 'accent' | 'warn' = 'primary';
  @Input() disabled = false;
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Output() onClick = new EventEmitter<MouseEvent>();
}
