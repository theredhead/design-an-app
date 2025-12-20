import { Component, inject } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';

export interface PromptDialogData {
  title: string;
  message: string;
  placeholder?: string;
  value?: string;
  confirmText?: string;
  cancelText?: string;
}

@Component({
  selector: 'app-prompt-dialog',
  standalone: true,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      @if (data.message) {
      <p>{{ data.message }}</p>
      }
      <mat-form-field style="width: 100%;">
        <mat-label>{{ data.placeholder || 'Value' }}</mat-label>
        <input matInput [(ngModel)]="value" (keyup.enter)="onConfirm()" />
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">
        {{ data.cancelText || 'Cancel' }}
      </button>
      <button mat-raised-button color="primary" (click)="onConfirm()">
        {{ data.confirmText || 'OK' }}
      </button>
    </mat-dialog-actions>
  `,
})
export class PromptDialogComponent {
  dialogRef = inject(MatDialogRef<PromptDialogComponent>);
  data = inject<PromptDialogData>(MAT_DIALOG_DATA);
  value = this.data.value || '';

  onConfirm(): void {
    this.dialogRef.close(this.value);
  }

  onCancel(): void {
    this.dialogRef.close(null);
  }
}
