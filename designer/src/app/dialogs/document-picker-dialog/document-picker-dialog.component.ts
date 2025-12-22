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
import type { DocumentMetadata } from '../../services/design.service';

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
  templateUrl: './document-picker-dialog.component.html',
  styleUrls: ['./document-picker-dialog.component.scss'],
})
export class DocumentPickerDialogComponent {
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
