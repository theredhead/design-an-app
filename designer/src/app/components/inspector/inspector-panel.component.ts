import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import type { MatChipInputEvent } from '@angular/material/chips';
import type { InspectorSelection } from '../inspector-selection.model';
import type { EntityDefinition } from '@platform/common';
import {
  asPropertyName,
  asPropertyTypeName,
  normalizeName,
} from '@platform/common';
import { EntityInspectorComponent } from './entity-inspector.component';
import { RelationInspectorComponent } from './relation-inspector.component';
import { IndexInspectorComponent } from './index-inspector.component';
import { DocumentInspectorComponent } from './document-inspector.component';
import { PropertyInspectorComponent } from './property-inspector.component';

@Component({
  selector: 'app-inspector-panel',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    EntityInspectorComponent,
    RelationInspectorComponent,
    IndexInspectorComponent,
    DocumentInspectorComponent,
    PropertyInspectorComponent,
  ],
  templateUrl: 'inspector-panel.component.html',
  styleUrls: ['inspector-panel.component.scss'],
})
export class InspectorPanelComponent {
  selection = input<InspectorSelection | null>(null);
  propertyTypeNames = input<string[]>([]);
  entities = input<EntityDefinition[]>([]);

  get isSystemSelection(): boolean {
    const sel = this.selection();
    if (!sel) return false;

    if (sel.type === 'entity') {
      return !!sel.data?.isSystemEntity;
    }

    const entityName =
      sel.type === 'property' || sel.type === 'relation' || sel.type === 'index'
        ? sel.entityName
        : undefined;
    if (!entityName) return false;
    const entity = this.entities().find((e) => e.name === entityName);
    return !!entity?.isSystemEntity;
  }

  get entitySelection(): Extract<
    InspectorSelection,
    { type: 'entity' }
  > | null {
    const sel = this.selection();
    return sel?.type === 'entity' ? sel : null;
  }

  get propertySelection(): Extract<
    InspectorSelection,
    { type: 'property' }
  > | null {
    const sel = this.selection();
    return sel?.type === 'property' ? sel : null;
  }

  get relationSelection(): Extract<
    InspectorSelection,
    { type: 'relation' }
  > | null {
    const sel = this.selection();
    return sel?.type === 'relation' ? sel : null;
  }

  get indexSelection(): Extract<InspectorSelection, { type: 'index' }> | null {
    const sel = this.selection();
    return sel?.type === 'index' ? sel : null;
  }

  get documentSelection(): Extract<
    InspectorSelection,
    { type: 'document' }
  > | null {
    const sel = this.selection();
    return sel?.type === 'document' ? sel : null;
  }

  // Property inspector helpers for passing to child
  get propertyTypeArgs(): { [key: string]: string | number } | null {
    const sel = this.selection();
    if (!sel || sel.type !== 'property' || !sel.data) return null;
    return sel.data.accessorClassArguments || null;
  }
  get propertyTypeArgsKeys(): string[] {
    const args = this.propertyTypeArgs;
    return args ? Object.keys(args) : [];
  }
  get propertyArgs(): { [key: string]: string | number } {
    const sel = this.selection();
    if (!sel || sel.type !== 'property' || !sel.data) return {};
    return { ...(this.propertyTypeArgs ?? {}) };
  }

  get nonAbstractEntities(): EntityDefinition[] {
    return this.entities().filter((e: EntityDefinition) => !e.abstract);
  }

  save = output<InspectorSelection | null>();
  inspectorClose = output<void>();
  deselect = output<void>();

  // Property inspector event handlers
  onPropertyInputChange({ key, value }: { key: string; value: unknown }) {
    this.onInputChange(key, value);

    if (key === 'displayName') {
      const sel = this.selection();
      if (sel?.type === 'property' && sel.data) {
        const normalized = normalizeName(String(value ?? ''));
        sel.data.name = asPropertyName(normalized);
      }
    }
  }
  onPropertyAccessorArgsChange() {
    const sel = this.selection();
    if (!sel || sel.type !== 'property' || !sel.data) return;
    sel.data.accessorClassArguments = { ...this.propertyArgs };
    this.onSave();
  }
  onPropertyAddEnumValue(event: MatChipInputEvent) {
    this.addEnumValue(event);
  }

  hasData(
    sel: InspectorSelection | null
  ): sel is InspectorSelection & { data: object } {
    return !!sel && !!sel.data;
  }

  onAbstractChange() {
    const sel = this.selection();
    if (sel?.type === 'entity' && sel.data) {
      if (sel.data.abstract) {
        sel.data.embedded = false;
      }
      this.onSave();
    }
  }

  onEmbeddedChange() {
    const sel = this.selection();
    if (sel?.type === 'entity' && sel.data) {
      if (sel.data.embedded) {
        sel.data.abstract = false;
      }
      this.onSave();
    }
  }

  onSave() {
    this.save.emit(this.selection());
  }

  onClose() {
    this.inspectorClose.emit();
  }

  onDeselect() {
    this.deselect.emit();
  }

  indexPropertiesString() {
    const sel = this.selection();
    if (sel?.type === 'index') {
      return sel.data.properties?.join(', ') ?? '';
    }
    return '';
  }

  onIndexPropertiesChange(value: string) {
    const sel = this.selection();
    if (sel?.type === 'index') {
      sel.data.properties = value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  get indexPropertyOptions(): string[] {
    const sel = this.selection();
    if (sel?.type !== 'index') return [];
    const entity = this.entities().find((e) => e.name === sel.entityName);
    return entity?.properties?.map((p) => p.name) ?? [];
  }

  addEnumValue(event: MatChipInputEvent) {
    // Kept for backward compatibility, but now handled by child
    const inputEl = event.input;
    const value = event.value?.trim();
    const sel = this.selection();
    if (value && sel?.type === 'property' && sel.data) {
      if (!Array.isArray(sel.data.enumValues)) {
        sel.data.enumValues = [];
      }
      sel.data.enumValues.push(value);
      this.onSave();
    }
    if (inputEl) {
      inputEl.value = '';
    }
  }

  onInputChange(field: string, value: unknown) {
    const sel = this.selection();
    if (!sel || sel.type !== 'property' || !sel.data) return;

    switch (field) {
      case 'displayName':
        sel.data.displayName = String(value ?? '');
        break;
      case 'description':
        sel.data.description = String(value ?? '');
        break;
      case 'type':
        sel.data.type = asPropertyTypeName(String(value ?? ''));
        break;
      case 'isNullable':
        sel.data.isNullable = Boolean(value);
        break;
      case 'isUnique':
        sel.data.isUnique = Boolean(value);
        break;
      default:
        return;
    }

    this.onSave();
  }
}
