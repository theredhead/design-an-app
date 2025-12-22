import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { DesignService } from '../services/design.service';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-json-view',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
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
  styles: [
    `
      :host {
        display: flex;
        flex: 1;
        min-width: 0;
      }

      .json-view {
        height: 100%;
        display: flex;
        flex-direction: column;
        width: 100%;
        min-width: 0;
      }

      .toolbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px;
        border-bottom: 1px solid #ddd;
      }

      .toolbar h2 {
        margin: 0;
      }

      .actions {
        display: flex;
        gap: 8px;
      }

      .json-container {
        flex: 1;
        display: flex;
        overflow: auto;
        padding: 20px;
        box-sizing: border-box;
      }

      .json-content {
        flex: 1;
        width: 100%;
        min-width: 0;
        padding: 20px;
        margin: 0;
        overflow-x: auto;
        white-space: pre;
        box-sizing: border-box;
      }

      .info-bar {
        display: flex;
        gap: 24px;
        padding: 12px 16px;
        border-top: 1px solid #ddd;
      }

      .info-bar span {
        display: flex;
        align-items: center;
        gap: 4px;
      }
    `,
  ],
})
export class JsonViewComponent {
  // Services
  private designService = inject(DesignService);
  /* layout only */
  propertyTypeCount = computed(() => {
    return this.designService.document().propertyTypes.size;
  });

  formattedJson = computed(() => {
    const doc = this.designService.getCurrentDocument();
    // Convert Maps to plain objects for JSON view
    const serializable = {
      ...doc,
      entities: Object.fromEntries(doc.entities),
      propertyTypes: Object.fromEntries(doc.propertyTypes),
    };
    return JSON.stringify(serializable, null, 2);
  });

  entityCount = computed(() => {
    return Array.from(this.designService.document().entities.values()).length;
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
      // Optionally, show a simple alert or do nothing
    } catch {
      // Optionally, show a simple alert or do nothing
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
    // Optionally, show a simple alert or do nothing
  }
}
