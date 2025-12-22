import { Component, input, output } from '@angular/core';
import type { InspectorSelection } from '../inspector-selection.model';
import type { EntityDefinition } from '@platform/common';
import { normalizeName } from '@platform/common';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';

type EntityBooleanField =
  | 'isRootEntity'
  | 'isSystemEntity'
  | 'audit'
  | 'history'
  | 'softDelete'
  | 'accessControl';

@Component({
  selector: 'app-entity-inspector',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatSelectModule,
    MatOptionModule,
  ],
  templateUrl: './entity-inspector.component.html',
})
export class EntityInspectorComponent {
  selection = input<Extract<InspectorSelection, { type: 'entity' }> | null>(
    null
  );
  entities = input<EntityDefinition[]>();
  readOnly = input(false);
  save = output<InspectorSelection | null>();
  deselect = output<void>();

  onSave() {
    if (this.readOnly()) return;
    this.ensureName();
    this.save.emit(this.selection());
  }

  onDeselect() {
    this.deselect.emit();
  }

  availableBaseEntities(): EntityDefinition[] {
    const currentName = this.selection()?.data?.name;
    return (this.entities() || []).filter((e) => e.name !== currentName);
  }

  onAbstractChange(value: boolean) {
    if (this.readOnly()) return;
    const sel = this.selection();
    if (sel?.type === 'entity' && sel.data) {
      sel.data.abstract = value;
      if (value) {
        sel.data.embedded = false;
      }
      this.onSave();
    }
  }

  onEmbeddedChange(value: boolean) {
    if (this.readOnly()) return;
    const sel = this.selection();
    if (sel?.type === 'entity' && sel.data) {
      sel.data.embedded = value;
      if (value) {
        sel.data.abstract = false;
      }
      this.onSave();
    }
  }

  onBooleanToggle(field: EntityBooleanField, value: boolean) {
    if (this.readOnly()) return;
    const sel = this.selection();
    if (sel?.type === 'entity' && sel.data) {
      (sel.data as EntityDefinition)[field] = value;
      this.onSave();
    }
  }

  onBaseEntityChange(value: EntityDefinition['baseEntity']) {
    if (this.readOnly()) return;
    const sel = this.selection();
    if (sel?.type === 'entity' && sel.data) {
      sel.data.baseEntity = value || undefined;
      this.onSave();
    }
  }

  onDisplayNameChange(value: string) {
    if (this.readOnly()) return;
    const sel = this.selection();
    if (sel?.type === 'entity' && sel.data) {
      sel.data.displayName = value;
    }
  }

  private ensureName(force = false) {
    const sel = this.selection();
    if (sel?.type !== 'entity' || !sel.data) return;
    const normalized = normalizeName(sel.data.displayName || 'Entity');
    if (force || !sel.data.name || sel.data.name.length === 0) {
      sel.data.name = normalized as EntityDefinition['name'];
    }
  }
}
