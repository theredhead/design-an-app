import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipInput, MatChipRemove } from '@angular/material/chips';
import { InspectorSelection } from './inspector-selection.model';
@Component({
  selector: 'app-inspector-panel',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatChipsModule,
    MatChipInput,
    MatChipRemove,
    MatCheckboxModule,
  ],
  templateUrl: 'inspector-panel.component.html',
  styleUrls: ['inspector-panel.component.scss'],
})
export class InspectorPanelComponent {
  hasData(
    sel: InspectorSelection | null
  ): sel is InspectorSelection & { data: object } {
    return !!sel && !!sel.data;
  }
  @Input() selection: InspectorSelection | null = null;

  @Output() save = new EventEmitter<InspectorSelection | null>();
  @Output() close = new EventEmitter<void>();
  @Output() deselect = new EventEmitter<void>();

  onSave() {
    this.save.emit(this.selection);
  }

  onClose() {
    this.close.emit();
  }

  onDeselect() {
    this.deselect.emit();
  }

  indexPropertiesString() {
    if (this.selection?.type === 'index') {
      return this.selection.data.properties?.join(', ') ?? '';
    }
    return '';
  }

  onIndexPropertiesChange(value: string) {
    if (this.selection?.type === 'index') {
      this.selection.data.properties = value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  addEnumValue(event: any) {
    const input = event.input;
    const value = event.value?.trim();
    if (value && this.selection && this.selection.data) {
      if (!Array.isArray(this.selection.data.enumValues)) {
        this.selection.data.enumValues = [];
      }
      this.selection.data.enumValues.push(value);
      this.onSave();
    }
    if (input) {
      input.value = '';
    }
  }
}
