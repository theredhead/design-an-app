import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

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
  imports: [MatDialogModule, FormsModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      @if (data.message) {
      <p>{{ data.message }}</p>
      }
      <label class="prompt-label" for="prompt-input">{{
        data.placeholder || 'Value'
      }}</label>
      <input
        id="prompt-input"
        class="prompt-input"
        [(ngModel)]="value"
        (keyup.enter)="onConfirm()"
        type="text"
      />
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
  styles: [
    `
      .prompt-label {
        display: block;
        font-weight: 500;
        margin-bottom: 6px;
      }

      .prompt-input {
        width: 100%;
        padding: 10px 12px;
        border: 1px solid #ccc;
        border-radius: 4px;
        font: inherit;
        outline: none;
      }

      .prompt-input:focus {
        border-color: #3f51b5;
        box-shadow: 0 0 0 2px rgba(63, 81, 181, 0.15);
      }
    `,
  ],
})
export class PromptDialogComponent {
  dialogRef =
    inject<MatDialogRef<PromptDialogComponent, string | null>>(MatDialogRef);
  data = inject<PromptDialogData>(MAT_DIALOG_DATA);
  value = this.data.value || '';

  onConfirm(): void {
    this.dialogRef.close(this.value);
  }

  onCancel(): void {
    this.dialogRef.close(null);
  }
}
