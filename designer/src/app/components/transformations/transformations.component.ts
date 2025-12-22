import { Component, TemplateRef, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { DesignService } from '../../services/design.service';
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
  templateUrl: './transformations.component.html',
  styleUrls: ['./transformations.component.scss'],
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
