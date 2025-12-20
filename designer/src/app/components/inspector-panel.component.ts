import {
  Component,
  computed,
  input,
  Input,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import {
  MatChipInput,
  MatChipRemove,
  MatChipInputEvent,
} from '@angular/material/chips';
import { InspectorSelection } from './inspector-selection.model';
import { EntityDefinition } from '@platform/common';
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
  public readonly entities = input<EntityDefinition[]>([]);
  nonAbstractEntities = computed(() =>
    this.entities().filter((e: EntityDefinition) => !e.abstract)
  );

  onAbstractChange() {
    if (this.selection?.type === 'entity' && this.selection.data) {
      if (this.selection.data.abstract) {
        this.selection.data.embedded = false;
      }
      this.onSave();
    }
  }

  onEmbeddedChange() {
    if (this.selection?.type === 'entity' && this.selection.data) {
      if (this.selection.data.embedded) {
        this.selection.data.abstract = false;
      }
      this.onSave();
    }
  }
  @Output() save = new EventEmitter<InspectorSelection | null>();
  @Output() closeInspector = new EventEmitter<void>();
  @Output() deselect = new EventEmitter<void>();

  onSave() {
    this.save.emit(this.selection);
  }

  onClose() {
    this.closeInspector.emit();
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

  addEnumValue(event: MatChipInputEvent) {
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
