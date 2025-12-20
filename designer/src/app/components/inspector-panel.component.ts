import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  EntityDefinition,
  PropertyDefinition,
  RelationDefinition,
} from '@platform/common';

import { DesignDocument } from '@platform/common';

export type InspectorSelection =
  | { type: 'document'; data: DesignDocument }
  | { type: 'entity'; data: EntityDefinition }
  | {
      type: 'property';
      data: PropertyDefinition;
      entityName: string;
      index: number;
    }
  | {
      type: 'relation';
      data: RelationDefinition;
      entityName: string;
      index: number;
    }
  | null;

@Component({
  selector: 'app-inspector-panel',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <div class="inspector-panel">
      @if (selection) {
      <div class="inspector-header">
        <h3>
          @if (selection.type === 'document') { Document Metadata } @else if
          (selection.type === 'entity') { Entity Details } @else if
          (selection.type === 'property') { Property Details } @else if
          (selection.type === 'relation') { Relation Details }
        </h3>
        <button mat-icon-button (click)="onClose()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="inspector-content">
        @if (selection.type === 'document') {
        <div class="form-section">
          <mat-form-field appearance="outline">
            <mat-label>Document Name</mat-label>
            <input matInput [(ngModel)]="selection.data.name" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Description</mat-label>
            <textarea
              matInput
              [(ngModel)]="selection.data.description"
              rows="3"
            ></textarea>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Version</mat-label>
            <input matInput [(ngModel)]="selection.data.version" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Row Identity Name</mat-label>
            <input matInput [(ngModel)]="selection.data.rowIdentityName" />
            <mat-hint>Default primary key property name</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Row Identity Type</mat-label>
            <mat-select [(ngModel)]="selection.data.rowIdentityType">
              <mat-option value="uuid">UUID</mat-option>
              <mat-option value="uint64">UInt64</mat-option>
            </mat-select>
          </mat-form-field>

          <button mat-raised-button color="primary" (click)="onSave()">
            Save Changes
          </button>
        </div>
        } @else if (selection.type === 'entity') {
        <div class="form-section">
          <mat-form-field appearance="outline">
            <mat-label>Display Name</mat-label>
            <input matInput [(ngModel)]="selection.data.displayName" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Name (Normalized)</mat-label>
            <input matInput [value]="selection.data.name" disabled />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Description</mat-label>
            <textarea
              matInput
              [(ngModel)]="selection.data.description"
              rows="3"
            ></textarea>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>toString Format</mat-label>
            <input matInput [(ngModel)]="selection.data.toStringFormat" />
            <mat-hint
              >e.g., {{ '{' }}firstName{{ '}' }} {{ '{' }}lastName{{
                '}'
              }}</mat-hint
            >
          </mat-form-field>

          <div class="checkbox-group">
            <mat-checkbox [(ngModel)]="selection.data.isRootEntity">
              Root Entity
            </mat-checkbox>
            <mat-checkbox [(ngModel)]="selection.data.audit">
              Audit Trail
            </mat-checkbox>
            <mat-checkbox [(ngModel)]="selection.data.history">
              History Tracking
            </mat-checkbox>
            <mat-checkbox [(ngModel)]="selection.data.softDelete">
              Soft Delete
            </mat-checkbox>
            <mat-checkbox [(ngModel)]="selection.data.accessControl">
              Access Control
            </mat-checkbox>
          </div>

          <button mat-raised-button color="primary" (click)="onSave()">
            Save Changes
          </button>
        </div>
        } @else if (selection.type === 'property') {
        <div class="form-section">
          <mat-form-field appearance="outline">
            <mat-label>Display Name</mat-label>
            <input matInput [(ngModel)]="selection.data.displayName" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Name (Normalized)</mat-label>
            <input matInput [value]="selection.data.name" disabled />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Type</mat-label>
            <mat-select [(ngModel)]="selection.data.type">
              <mat-option value="string">String</mat-option>
              <mat-option value="text">Text</mat-option>
              <mat-option value="number">Number</mat-option>
              <mat-option value="integer">Integer</mat-option>
              <mat-option value="float">Float</mat-option>
              <mat-option value="decimal">Decimal</mat-option>
              <mat-option value="boolean">Boolean</mat-option>
              <mat-option value="date">Date</mat-option>
              <mat-option value="datetime">DateTime</mat-option>
              <mat-option value="timestamp">Timestamp</mat-option>
              <mat-option value="json">JSON</mat-option>
              <mat-option value="uuid">UUID</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Description</mat-label>
            <textarea
              matInput
              [(ngModel)]="selection.data.description"
              rows="2"
            ></textarea>
          </mat-form-field>

          <div class="checkbox-group">
            <mat-checkbox [(ngModel)]="selection.data.isNullable">
              Nullable
            </mat-checkbox>
            <mat-checkbox [(ngModel)]="selection.data.isUnique">
              Unique
            </mat-checkbox>
          </div>

          <button mat-raised-button color="primary" (click)="onSave()">
            Save Changes
          </button>
        </div>
        } @else if (selection.type === 'relation') {
        <div class="form-section">
          <mat-form-field appearance="outline">
            <mat-label>Display Name</mat-label>
            <input matInput [(ngModel)]="selection.data.displayName" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Name (Normalized)</mat-label>
            <input matInput [value]="selection.data.name" disabled />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Target Entity</mat-label>
            <input matInput [value]="selection.data.targetEntity" disabled />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Relation Type</mat-label>
            <mat-select [(ngModel)]="selection.data.relationType">
              <mat-option value="one-to-one">One to One</mat-option>
              <mat-option value="one-to-many">One to Many</mat-option>
              <mat-option value="many-to-one">Many to One</mat-option>
              <mat-option value="many-to-many">Many to Many</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Description</mat-label>
            <textarea
              matInput
              [(ngModel)]="selection.data.description"
              rows="2"
            ></textarea>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Reverse Relation Display Name</mat-label>
            <input
              matInput
              [(ngModel)]="selection.data.reverseRelationDisplayName"
            />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Reverse Relation Name</mat-label>
            <input
              matInput
              [value]="selection.data.reverseRelationName"
              disabled
            />
          </mat-form-field>

          <button mat-raised-button color="primary" (click)="onSave()">
            Save Changes
          </button>
        </div>
        }
      </div>
      }
    </div>
  `,
  styles: [
    `
      .inspector-panel {
        display: flex;
        flex-direction: column;
        min-height: 100%;
        background: white;
        border-left: 1px solid #ddd;
      }

      .inspector-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px;
        border-bottom: 1px solid #ddd;
      }

      .inspector-header h3 {
        margin: 0;
        font-size: 1.1rem;
        font-weight: 500;
      }

      .inspector-content {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
      }

      .form-section {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      mat-form-field {
        width: 100%;
      }

      .checkbox-group {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 8px 0;
      }

      .empty-inspector {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        flex: 1;
        min-height: 100%;
        color: #999;
        padding: 2rem;
      }

      .empty-inspector mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        margin-bottom: 16px;
      }

      button[mat-raised-button] {
        margin-top: 8px;
      }
    `,
  ],
})
export class InspectorPanelComponent {
  @Input() selection: InspectorSelection = null;
  @Output() save = new EventEmitter<InspectorSelection>();
  @Output() closed = new EventEmitter<void>();

  onSave(): void {
    this.save.emit(this.selection);
  }

  onClose(): void {
    this.closed.emit();
  }
}
