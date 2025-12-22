import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';
import type { DocumentMetadata } from '../services/design.service';

export interface DocumentPickerDialogData {
  documents: DocumentMetadata[];
  currentDocumentId: string | null;
}

export interface DocumentPickerResult {
  action: 'load' | 'delete' | 'rename';
  documentId?: string;
  newName?: string;
}

@Component({
  selector: 'app-document-picker-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatListModule,
    MatTooltipModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <h2 mat-dialog-title>Manage Documents</h2>
    <mat-dialog-content>
      @if (data.documents.length > 0) {
      <mat-list>
        @for (doc of data.documents; track doc.id) {
        <mat-list-item [class.current]="doc.id === data.currentDocumentId">
          <mat-icon matListItemIcon>description</mat-icon>
          <div matListItemTitle>
            {{ doc.name }}
            @if (doc.id === data.currentDocumentId) {
            <span class="current-badge">(current)</span>
            }
          </div>
          <div matListItemLine>
            {{ doc.description }} • {{ doc.lastModified | date : 'short' }}
          </div>
          <div matListItemMeta>
            <button
              mat-icon-button
              (click)="onLoad(doc.id)"
              [disabled]="doc.id === data.currentDocumentId"
              matTooltip="Load"
            >
              <mat-icon>folder_open</mat-icon>
            </button>
            <button
              mat-icon-button
              (click)="onRename(doc.id)"
              [disabled]="doc.id !== data.currentDocumentId"
              matTooltip="Rename"
            >
              <mat-icon>edit</mat-icon>
            </button>
            <button
              mat-icon-button
              color="warn"
              (click)="onDelete(doc.id)"
              matTooltip="Delete"
            >
              <mat-icon>delete</mat-icon>
            </button>
          </div>
        </mat-list-item>
        }
      </mat-list>
      } @if (data.documents.length === 0) {
      <p style="text-align: center; padding: 20px; color: #999;"></p>
      <p style="padding: 20px;">No saved documents</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onClose()">Close</button>
    </mat-dialog-actions>
  `,
  styles: [
    `
      mat-list-item.current {
        background-color: rgba(0, 0, 0, 0.04);
      }

      .current-badge {
        color: #1976d2;
        font-weight: 500;
        margin-left: 8px;
      }

      mat-dialog-content {
        min-width: 500px;
        max-height: 400px;
      }
    `,
  ],
})
export class DocumentPickerDialogComponent {
  // Services
  public dialogRef = inject(MatDialogRef<DocumentPickerDialogComponent>);
  public data = inject<DocumentPickerDialogData>(MAT_DIALOG_DATA);

  onLoad(documentId: string): void {
    this.dialogRef.close({
      action: 'load',
      documentId,
    } as DocumentPickerResult);
  }

  onDelete(documentId: string): void {
    this.dialogRef.close({
      action: 'delete',
      documentId,
    } as DocumentPickerResult);
  }

  onRename(documentId: string): void {
    this.dialogRef.close({
      action: 'rename',
      documentId,
    } as DocumentPickerResult);
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
