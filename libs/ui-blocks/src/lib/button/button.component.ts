import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MaterialButtonComponent } from '@platform/ui-kit';

@Component({
  selector: 'lib-platform-button',
  standalone: true,
  imports: [MaterialButtonComponent],
  template: `
    <material-button
      appearance="elevated"
      [color]="color"
      [disabled]="disabled"
      [type]="type"
      (click)="clicked.emit($event)"
    >
      <ng-content></ng-content>
    </material-button>
  `,
  styles: [],
})
export class PlatformButtonComponent {
  @Input() color: 'primary' | 'accent' | 'warn' = 'primary';
  @Input() disabled = false;
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Output() clicked = new EventEmitter<MouseEvent>();
}
