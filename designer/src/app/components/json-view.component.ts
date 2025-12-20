import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DesignService } from '../services/design.service';

@Component({
  selector: 'app-json-view',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
  ],
  template: `
    <div class="json-view">
      <div class="toolbar">
        <h2>JSON Document</h2>
        <div class="actions">
          <button mat-raised-button color="primary" (click)="copyToClipboard()">
            <mat-icon>content_copy</mat-icon>
            Copy
          </button>
          <button mat-raised-button (click)="downloadJson()">
            <mat-icon>download</mat-icon>
            Download
          </button>
        </div>
      </div>
      
      <div class="json-container">
        <pre class="json-content">{{ formattedJson() }}</pre>
      </div>
      
      <div class="info-bar">
        <span>Entities: {{ entityCount() }}</span>
        <span>Property Types: {{ propertyTypeCount() }}</span>
        <span>Size: {{ jsonSize() }}</span>
      </div>
    </div>
  `,
  styles: [`
    .json-view {
      height: 100%;
      display: flex;
      flex-direction: column;
      background: #f5f5f5;
    }

    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      background: white;
      border-bottom: 1px solid #ddd;
    }

    .toolbar h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 500;
    }

    .actions {
      display: flex;
      gap: 8px;
    }

    .json-container {
      flex: 1;
      overflow: auto;
      padding: 20px;
    }

    .json-content {
      background: #1e1e1e;
      color: #d4d4d4;
      padding: 20px;
      border-radius: 4px;
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', 'Consolas', monospace;
      font-size: 13px;
      line-height: 1.6;
      margin: 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      overflow-x: auto;
      white-space: pre;
    }

    .info-bar {
      display: flex;
      gap: 24px;
      padding: 12px 16px;
      background: white;
      border-top: 1px solid #ddd;
      font-size: 13px;
      color: #666;
    }

    .info-bar span {
      display: flex;
      align-items: center;
      gap: 4px;
    }
  `],
})
export class JsonViewComponent {
  // Services
  private designService = inject(DesignService);
  private snackBar = inject(MatSnackBar);

  formattedJson = computed(() => {
    return this.designService.exportDocument();
  });

  entityCount = computed(() => {
    return this.designService.document().entities.size;
  });

  propertyTypeCount = computed(() => {
    return this.designService.document().propertyTypes.size;
  });

  jsonSize = computed(() => {
    const bytes = new Blob([this.formattedJson()]).size;
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  });

  async copyToClipboard(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.formattedJson());
      this.snackBar.open('JSON copied to clipboard', 'Close', {
        duration: 2000,
      });
    } catch {
      this.snackBar.open('Failed to copy to clipboard', 'Close', {
        duration: 3000,
      });
    }
  }

  downloadJson(): void {
    const json = this.formattedJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const doc = this.designService.getCurrentDocument();
    a.href = url;
    a.download = `${doc.name.replace(/[^a-z0-9]/gi, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    this.snackBar.open('JSON file downloaded', 'Close', {
      duration: 2000,
    });
  }
}
