import { Component, input, output } from '@angular/core';
import type { InspectorSelection } from '../inspector-selection.model';
import type { EntityDefinition, RelationDefinition } from '@platform/common';
import { asPropertyName, normalizeName } from '@platform/common';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-relation-inspector',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatSelectModule,
    MatOptionModule,
  ],
  templateUrl: './relation-inspector.component.html',
})
export class RelationInspectorComponent {
  selection = input<Extract<InspectorSelection, { type: 'relation' }> | null>(
    null
  );
  entities = input<EntityDefinition[]>();
  readOnly = input(false);
  save = output<InspectorSelection | null>();
  deselect = output<void>();

  onSave() {
    if (this.readOnly()) return;
    this.ensureName();
    this.ensureForeignKey();
    this.save.emit(this.selection());
  }

  onDisplayNameChange(value: string) {
    if (this.readOnly()) return;
    const sel = this.selection();
    if (sel?.type === 'relation' && sel.data) {
      sel.data.displayName = value;
    }
  }

  onDeselect() {
    this.deselect.emit();
  }
  // ...existing code...

  reverseRelationCandidates(): RelationDefinition[] {
    const sel = this.selection();
    if (sel?.type !== 'relation' || !sel.data || !sel.entityName) return [];
    const target = (this.entities() || []).find(
      (e) => e.name === sel.data.targetEntity
    );
    if (!target || !target.relations) return [];
    return target.relations.filter(
      (rel) => rel.targetEntity === sel.entityName
    );
  }

  onReverseRelationChange(value: string) {
    if (this.readOnly()) return;
    const sel = this.selection();
    if (sel?.type === 'relation' && sel.data) {
      sel.data.reverseRelationName = value || '';
      if (value) {
        const match = this.reverseRelationCandidates().find(
          (r) => r.name === value
        );
        if (match) {
          sel.data.reverseRelationDisplayName = match.displayName || match.name;
        }
      }
      this.onSave();
    }
  }

  private ensureName(force = false) {
    if (this.readOnly()) return;
    const sel = this.selection();
    if (sel?.type !== 'relation' || !sel.data) return;
    const normalized = normalizeName(sel.data.displayName || 'relation');
    if (force || !sel.data.name || sel.data.name.length === 0) {
      sel.data.name = normalized;
    }
  }

  private ensureForeignKey() {
    if (this.readOnly()) return;
    const sel = this.selection();
    if (sel?.type !== 'relation' || !sel.data) return;
    sel.data.foreignKeyProperties = [asPropertyName('_rowId')];
  }
}
