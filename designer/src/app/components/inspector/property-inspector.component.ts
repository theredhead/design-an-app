import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import type { MatChipInputEvent } from '@angular/material/chips';
import type { InspectorSelection } from '../inspector-selection.model';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatOptionModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { normalizeName } from '@platform/common';

@Component({
  selector: 'app-property-inspector',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatChipsModule,
    MatCheckboxModule,
    MatInputModule,
    MatIconModule,
  ],
  templateUrl: './property-inspector.component.html',
  styleUrls: ['./property-inspector.component.scss'],
})
export class PropertyInspectorComponent implements OnChanges {
  @Input() selection!: Extract<InspectorSelection, { type: 'property' }>;
  @Input() propertyTypeNames: string[] = [];
  @Input() propertyTypeArgs: Record<string, string | number> | null = null;
  @Input() propertyTypeArgsKeys: string[] = [];
  @Input() propertyArgs: Record<string, string | number> = {};
  @Input() readOnly = false;
  @Output() inputChange = new EventEmitter<{ key: string; value: unknown }>();
  @Output() accessorArgsChange = new EventEmitter<void>();
  @Output() addEnumValueEvent = new EventEmitter<MatChipInputEvent>();
  @Output() save = new EventEmitter<void>();
  @Output() deselect = new EventEmitter<void>();

  displayNameInput = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selection']) {
      this.displayNameInput = this.selection?.data.displayName || '';
    }
  }

  onInputChange(key: string, value: unknown) {
    if (this.readOnly) return;
    this.inputChange.emit({ key, value });
  }
  onAccessorArgsChange() {
    if (this.readOnly) return;
    this.accessorArgsChange.emit();
  }
  commitDisplayName(): void {
    if (this.readOnly) return;
    this.onInputChange('displayName', this.displayNameInput);
    this.onInputChange(
      'name',
      normalizeName(this.displayNameInput || 'property')
    );
    this.onSave();
  }
  addEnumValue(event: MatChipInputEvent) {
    if (this.readOnly) return;
    this.addEnumValueEvent.emit(event);
  }
  onSave() {
    if (this.readOnly) return;
    this.save.emit();
  }
  onDeselect() {
    this.deselect.emit();
  }
}
