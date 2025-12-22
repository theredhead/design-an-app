import { Component, TemplateRef, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { DesignService } from '../services/design.service';
import { MariaDbTransformation } from '@platform/common';
import type { DesignDocument } from '@platform/common';

@Component({
  selector: 'app-transformations',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatDialogModule,
    MatProgressBarModule,
  ],
  template: `
    <div class="transformations-page">
      <div class="pane">
        <mat-card class="mat-elevation-z4">
          <mat-card-title>Transformations</mat-card-title>
          <mat-card-subtitle>
            Select targets to run. Only MariaDB is wired for now.
          </mat-card-subtitle>
          <mat-card-content class="list-pane">
            <div class="group" *ngFor="let group of groupedTransformations">
              <div class="group-title">{{ group.label }}</div>
              <div class="item" *ngFor="let t of group.items">
                <mat-checkbox
                  [checked]="t.selected"
                  (change)="toggle(t)"
                  [disabled]="!t.enabled || isRunning"
                >
                  {{ t.name }}
                </mat-checkbox>
                <div class="meta">{{ t.target }}</div>
              </div>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button
              mat-raised-button
              color="primary"
              (click)="runSelected()"
              [disabled]="isRunning || !hasRunnableSelection"
            >
              <mat-icon>{{
                isRunning ? 'hourglass_top' : 'play_arrow'
              }}</mat-icon>
              {{ isRunning ? 'Running…' : 'Run Selected' }}
            </button>
          </mat-card-actions>
        </mat-card>
      </div>

      <div class="pane">
        <mat-card class="mat-elevation-z4">
          <mat-card-title>Generated Outputs</mat-card-title>
          <mat-card-content class="outputs-pane">
            <div class="outputs-header">
              <span class="muted">{{ outputs.length }} file(s)</span>
              <button
                mat-stroked-button
                (click)="downloadAll()"
                [disabled]="outputs.length === 0 || isRunning"
              >
                <mat-icon>archive</mat-icon>
                Download All
              </button>
            </div>

            <div class="running" *ngIf="isRunning">
              <mat-progress-bar mode="indeterminate" color="accent" />
              <span class="muted small">{{
                runningStatus || 'Running transformations…'
              }}</span>
            </div>

            <div class="outputs-list">
              <div *ngIf="outputs.length === 0" class="muted">
                No outputs yet.
              </div>
              <div
                class="output"
                *ngFor="let out of outputs"
                [class.selected]="out === selectedOutput"
                (click)="openPreview(out)"
                (keyup.enter)="openPreview(out)"
                (keyup.space)="openPreview(out); $event.preventDefault()"
                tabindex="0"
                role="button"
              >
                <div class="output-row">
                  <div>
                    <div class="output-title">{{ out.name }}</div>
                    <div class="output-meta">
                      {{ out.target }} •
                      {{ out.timestamp | date : 'shortTime' }}
                    </div>
                  </div>
                  <button
                    mat-icon-button
                    (click)="download(out); $event.stopPropagation()"
                  >
                    <mat-icon>download</mat-icon>
                  </button>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <ng-template #previewDialog let-data>
        <h2 mat-dialog-title>{{ data.name }}</h2>
        <mat-dialog-content class="dialog-content">
          <div class="output-meta">{{ data.target }}</div>
          <pre class="dialog-pre">
            <code [innerHTML]="highlight(data)"></code>
          </pre>
        </mat-dialog-content>
        <mat-dialog-actions align="end">
          <button mat-stroked-button (click)="download(data)">
            <mat-icon>download</mat-icon>
            Download
          </button>
          <button mat-raised-button color="primary" mat-dialog-close>
            Close
          </button>
        </mat-dialog-actions>
      </ng-template>
    </div>
  `,
  styles: [
    `
      :host {
        display: flex;
        flex: 1;
        min-height: 0;
        width: 100%;
      }

      .transformations-page {
        flex: 1;
        display: flex;
        gap: 16px;
        padding: 16px;
        box-sizing: border-box;
        min-height: 0;
      }

      .pane {
        flex: 1;
        min-width: 0;
        display: flex;
      }

      mat-card {
        flex: 1;
        display: flex;
        flex-direction: column;
      }

      .list-pane,
      .outputs-pane {
        overflow: auto;
        max-height: calc(100vh - 220px);
      }

      .outputs-pane {
        display: flex;
        flex-direction: column;
        gap: 12px;
        overflow-x: hidden;
      }

      .outputs-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .outputs-list {
        flex: 1;
        overflow-y: auto;
        overflow-x: hidden;
      }

      .group {
        margin-bottom: 12px;
        padding-bottom: 8px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }

      .group-title {
        font-weight: 600;
        margin-bottom: 4px;
      }

      .item {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 6px 0;
      }

      .meta {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.7);
      }

      mat-card-actions {
        display: flex;
        justify-content: flex-end;
        padding: 12px 16px 16px;
        gap: 8px;
      }

      .outputs-pane .output {
        padding: 8px 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        cursor: pointer;
      }

      .output.selected {
        background: rgba(255, 255, 255, 0.05);
        border-radius: 4px;
      }

      .output-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .output-title {
        font-weight: 600;
      }

      .output-meta {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.7);
      }

      .muted {
        color: rgba(255, 255, 255, 0.7);
      }

      .muted.small {
        font-size: 12px;
      }

      .running {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .dialog-content {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .dialog-pre {
        margin: 0;
        max-height: 60vh;
        overflow: auto;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 6px;
        padding: 12px;
      }

      .dialog-pre code {
        white-space: pre;
        display: block;
        color: #e3e8ef;
      }

      .syntax-keyword {
        color: #80cbc4;
        font-weight: 600;
      }

      .syntax-string {
        color: #c792ea;
      }
    `,
  ],
})
export class TransformationsComponent {
  @ViewChild('previewDialog') previewDialog!: TemplateRef<unknown>;
  isRunning = false;
  runningStatus: string | null = null;
  private readonly sqlKeywordRegex =
    /\b(create|table|primary|key|not|null|default|timestamp|current_timestamp|insert|into|values|update|set|where|delete|from|constraint|foreign|references|on|drop|alter|add|unique|index|auto_increment)\b/gi;

  transformations = [
    {
      id: 'mariadb',
      name: 'MariaDB Schema',
      target: 'database/mariadb',
      group: 'Database',
      enabled: true,
      selected: true,
    },
    {
      id: 'postgres',
      name: 'PostgreSQL Schema',
      target: 'database/postgres',
      group: 'Database',
      enabled: false,
      selected: false,
    },
    {
      id: 'types',
      name: 'Type Definitions',
      target: 'typescript/types',
      group: 'Types',
      enabled: false,
      selected: false,
    },
  ];

  outputs: {
    name: string;
    target: string;
    timestamp: number;
    content: string;
  }[] = [];
  selectedOutput: {
    name: string;
    target: string;
    timestamp: number;
    content: string;
  } | null = null;
  private readonly dialog = inject(MatDialog);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly designService = inject(DesignService);

  get groupedTransformations() {
    const groups: Record<string, typeof this.transformations> = {};
    this.transformations.forEach((t) => {
      groups[t.group] = groups[t.group] || [];
      groups[t.group].push(t);
    });
    return Object.entries(groups).map(([label, items]) => ({ label, items }));
  }

  get hasRunnableSelection(): boolean {
    return this.transformations.some((t) => t.enabled && t.selected);
  }

  toggle(t: (typeof this.transformations)[number]): void {
    if (!t.enabled || this.isRunning) return;
    t.selected = !t.selected;
  }

  async runSelected(): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;
    this.runningStatus = 'Preparing transformations…';
    try {
      const document = this.designService.getCurrentDocument();
      const runnable = this.transformations.filter(
        (t) => t.enabled && t.selected
      );
      let index = 0;
      for (const t of runnable) {
        index += 1;
        this.runningStatus = `Running ${t.name} (${index}/${runnable.length})`;
        await this.runTransformation(t, document);
      }
    } finally {
      this.isRunning = false;
      this.runningStatus = null;
    }
  }

  openPreview(out: NonNullable<typeof this.selectedOutput>): void {
    this.selectedOutput = out;
    this.dialog.open(this.previewDialog, {
      data: out,
      width: '720px',
    });
  }

  async download(out: NonNullable<typeof this.selectedOutput>): Promise<void> {
    const blob = new Blob([out.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${out.name.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async downloadAll(): Promise<void> {
    if (this.outputs.length === 0) return;
    const files = this.outputs.map((o, i) => ({
      name: `${String(i + 1).padStart(2, '0')}-${o.name.replace(
        /\s+/g,
        '_'
      )}.txt`,
      content: o.content,
    }));

    const bundle = files
      .map((f) => `=== ${f.name} ===\n${f.content}\n`)
      .join('\n');
    this.saveBlob(
      new Blob([bundle], { type: 'text/plain' }),
      'transformations.txt'
    );
  }

  private saveBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  private async runTransformation(
    t: {
      id: string;
      name: string;
      target: string;
    },
    document: DesignDocument
  ): Promise<void> {
    try {
      let content = '';
      if (t.id === 'mariadb') {
        const transformer = new MariaDbTransformation();
        content = await transformer.apply(document);
      } else {
        content = '-- Transformation not implemented yet';
      }
      this.addOutput(t, content);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unknown transformation error';
      this.addOutput(t, `-- Error running transformation: ${message}`);
    }
  }

  private addOutput(
    t: {
      name: string;
      target: string;
    },
    content: string
  ): void {
    const output = {
      name: `${t.name} output`,
      target: t.target,
      timestamp: Date.now(),
      content,
    };
    this.outputs = [output, ...this.outputs];
    this.selectedOutput = output;
  }

  highlight(out: NonNullable<typeof this.selectedOutput>): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(
      this.highlightContent(out.target, out.content)
    );
  }

  private highlightContent(target: string, content: string): string {
    const escaped = this.escapeHtml(content);
    if (!target.startsWith('database/')) {
      return escaped;
    }

    const segments = escaped.split(/('[^']*')/g);
    return segments
      .map((segment, index) => {
        if (index % 2 === 1) {
          return `<span class="syntax-string">${segment}</span>`;
        }
        return segment.replace(this.sqlKeywordRegex, (match) => {
          return `<span class="syntax-keyword">${match.toUpperCase()}</span>`;
        });
      })
      .join('');
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
}
