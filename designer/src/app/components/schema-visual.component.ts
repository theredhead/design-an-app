import {
  Component,
  inject,
  effect,
  ElementRef,
  viewChild,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import mermaid from 'mermaid';
import { DesignService } from '../services/design.service';
import { EntityDefinition, RelationDefinition } from '@platform/common';

@Component({
  selector: 'app-schema-visual',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  template: `
    <div class="schema-visual">
      <div class="toolbar">
        <h2>Visual Schema</h2>
        <div class="actions">
          <button mat-raised-button color="primary" (click)="copySyntax()">
            <mat-icon>content_copy</mat-icon>
            Copy
          </button>
          <button mat-raised-button (click)="refreshDiagram()">
            <mat-icon>refresh</mat-icon>
            Refresh
          </button>
          <button mat-stroked-button (click)="zoomOut()" title="Zoom out">
            <mat-icon>zoom_out</mat-icon>
          </button>
          <button mat-stroked-button (click)="zoomIn()" title="Zoom in">
            <mat-icon>zoom_in</mat-icon>
          </button>
          <button mat-stroked-button (click)="resetZoom()" title="Reset zoom">
            <mat-icon>center_focus_strong</mat-icon>
          </button>
        </div>
      </div>

      <div class="mermaid-container" [class.dark]="isDarkMode">
        <div
          #mermaidDiv
          class="mermaid-content"
          [style.transform]="'scale(' + scale() + ') '"
          [style.transformOrigin]="'top left'"
          [style.width]="100 / scale() + '%'"
        ></div>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex: 1;
      min-width: 0;
    }

    .schema-visual {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 100%;
      min-width: 0;
    }

    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      border-bottom: 1px solid #ddd;
    }

    .toolbar h2 {
      margin: 0;
    }

    .actions {
      display: flex;
      gap: 0.5rem;
    }

    .mermaid-container {
      flex: 1;
      overflow: auto;
      padding: 1.5rem 2rem;
      display: flex;
      justify-content: flex-start;
      align-items: flex-start;
      width: 100%;
      box-sizing: border-box;
      background: #f7f8fb;
      transition: background 0.2s ease;
    }

    .mermaid-container.dark {
      background: #0f0f10;
    }

    .mermaid-content {
      padding: 2rem;
      width: 100%;
      min-width: 0;
      box-sizing: border-box;
      display: flex;
    }

    .mermaid-content svg {
      width: 100% !important;
      height: auto;
      max-width: none;
      flex: 1 1 auto;
      display: block;
    }
  `,
})
export class SchemaVisualComponent {
  private designService = inject(DesignService);
  private snackBar = inject(MatSnackBar);
  mermaidDiv = viewChild<ElementRef<HTMLDivElement>>('mermaidDiv');

  private prefersDark =
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

  scale = signal(1);

  private diagramId = 0;

  constructor() {
    // Initialize Mermaid with theme based on user preference
    this.configureMermaid();

    this.prefersDark?.addEventListener('change', () => {
      this.configureMermaid();
      this.renderDiagram();
    });

    // Auto-render when document changes
    effect(() => {
      this.renderDiagram();
    });
  }

  get isDarkMode(): boolean {
    return !!this.prefersDark?.matches;
  }

  private generateMermaidERD(): string {
    const doc = this.designService.document();
    const entities = Array.from(doc.entities.values());

    if (entities.length === 0) {
      return 'erDiagram\n  NO_ENTITIES["No entities defined yet"]';
    }

    let mermaidCode = 'erDiagram\n';

    // Add entities with their properties
    entities.forEach((entity: EntityDefinition) => {
      const entityName = entity.name.replace(/[^a-zA-Z0-9_]/g, '_');
      const displayName = entity.displayName || entity.name;
      mermaidCode += `  ${entityName}["${displayName}"] {\n`;

      // Add properties
      entity.properties.forEach((prop) => {
        const propType = this.getMermaidType(prop.type);
        const propName = prop.name.replace(/[^a-zA-Z0-9_]/g, '_');
        mermaidCode += `    ${propType} ${propName}\n`;
      });

      mermaidCode += '  }\n';
    });

    // Add relations
    entities.forEach((entity: EntityDefinition) => {
      entity.relations.forEach((rel: RelationDefinition) => {
        const sourceName = entity.name.replace(/[^a-zA-Z0-9_]/g, '_');
        const targetName = rel.targetEntity.replace(/[^a-zA-Z0-9_]/g, '_');
        const relSymbol = this.getRelationSymbol(rel.relationType);
        const relName = rel.name.replace(/[^a-zA-Z0-9_\s]/g, '');

        mermaidCode += `  ${sourceName} ${relSymbol} ${targetName} : "${relName}"\n`;
      });
    });

    return mermaidCode;
  }

  private getMermaidType(type: string): string {
    const typeMap: Record<string, string> = {
      string: 'string',
      text: 'string',
      number: 'int',
      integer: 'int',
      float: 'float',
      decimal: 'decimal',
      boolean: 'bool',
      date: 'date',
      datetime: 'datetime',
      timestamp: 'timestamp',
      json: 'json',
      uuid: 'uuid',
    };

    return typeMap[type.toLowerCase()] || 'string';
  }

  private getRelationSymbol(relationType: string): string {
    switch (relationType) {
      case 'one-to-one':
        return '||--||';
      case 'one-to-many':
        return '||--o{';
      case 'many-to-one':
        return '}o--||';
      case 'many-to-many':
        return '}o--o{';
      default:
        return '||--||';
    }
  }

  async renderDiagram(): Promise<void> {
    const container = this.mermaidDiv()?.nativeElement;
    if (!container) return;

    const mermaidCode = this.generateMermaidERD();
    const id = `mermaid-${this.diagramId++}`;

    try {
      // Clear previous content
      container.innerHTML = '';

      // Reconfigure theme before rendering
      this.configureMermaid();

      // Render new diagram
      const { svg } = await mermaid.render(id, mermaidCode);
      container.innerHTML = svg;

      const svgEl = container.querySelector('svg');
      if (svgEl) {
        svgEl.removeAttribute('height');
        svgEl.setAttribute('width', '100%');
        svgEl.style.width = '100%';
        svgEl.style.height = 'auto';
        svgEl.style.maxWidth = '100%';
        svgEl.setAttribute('preserveAspectRatio', 'xMinYMin meet');
      }
    } catch (error) {
      console.error('Mermaid rendering error:', error);
      container.innerHTML = `
        <div style="color: #f44336; padding: 1rem; text-align: center;">
          <div style="padding: 1rem;">
          <p><strong>Error rendering diagram</strong></p>
          <pre style="text-align: left; background: #fafafa; padding: 1rem; border-radius: 4px; overflow: auto;">${error}</pre>
            <pre style="padding: 1rem;">${error}</pre>
        </div>
      `;
    }
  }

  zoomIn(): void {
    this.scale.update((s) => this.clampScale(s + 0.1));
  }

  zoomOut(): void {
    this.scale.update((s) => this.clampScale(s - 0.1));
  }

  resetZoom(): void {
    this.scale.set(1);
  }

  private clampScale(value: number): number {
    return Math.min(2, Math.max(0.5, Number(value.toFixed(2))));
  }

  private configureMermaid(): void {
    const isDark = this.isDarkMode;
    mermaid.initialize({
      startOnLoad: false,
      theme: isDark ? 'dark' : 'neutral',
      securityLevel: 'loose',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      themeVariables: {
        background: isDark ? '#0f0f10' : '#f7f8fb',
      },
      er: {
        useMaxWidth: true,
      },
    });
  }

  refreshDiagram(): void {
    this.renderDiagram();
  }

  async copySyntax(): Promise<void> {
    const mermaidCode = this.generateMermaidERD();
    try {
      await navigator.clipboard.writeText(mermaidCode);
      this.snackBar.open('Mermaid syntax copied to clipboard', 'Close', {
        duration: 3000,
      });
    } catch (error) {
      console.error('Failed to copy syntax:', error);
      this.snackBar.open('Failed to copy to clipboard', 'Close', {
        duration: 3000,
      });
    }
  }
}
