import {
  Component,
  inject,
  effect,
  ElementRef,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import mermaid from 'mermaid';
import { DesignService } from '../services/design.service';
import { EntityDefinition, RelationDefinition } from '@platform/common';

@Component({
  selector: 'app-schema-visual',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
  ],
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
        </div>
      </div>

      <div class="mermaid-container">
        <div #mermaidDiv class="mermaid-content"></div>
      </div>
    </div>
  `,
  styles: `
    .schema-visual {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: #f5f5f5;
    }

    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      background: white;
      border-bottom: 1px solid #ddd;
    }

    .toolbar h2 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 500;
    }

    .actions {
      display: flex;
      gap: 0.5rem;
    }

    .mermaid-container {
      flex: 1;
      overflow: auto;
      padding: 2rem;
      display: flex;
      justify-content: center;
      align-items: flex-start;
    }

    .mermaid-content {
      background: white;
      padding: 2rem;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      min-width: 600px;
    }
  `,
})
export class SchemaVisualComponent {
  private designService = inject(DesignService);
  private snackBar = inject(MatSnackBar);
  mermaidDiv = viewChild<ElementRef<HTMLDivElement>>('mermaidDiv');

  private diagramId = 0;

  constructor() {
    // Initialize Mermaid
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      er: {
        useMaxWidth: true,
      },
    });

    // Auto-render when document changes
    effect(() => {
      const doc = this.designService.document();
      if (doc.entities.size > 0) {
        this.renderDiagram();
      }
    });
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

      // Render new diagram
      const { svg } = await mermaid.render(id, mermaidCode);
      container.innerHTML = svg;
    } catch (error) {
      console.error('Mermaid rendering error:', error);
      container.innerHTML = `
        <div style="color: #f44336; padding: 1rem; text-align: center;">
          <p><strong>Error rendering diagram</strong></p>
          <pre style="text-align: left; background: #fafafa; padding: 1rem; border-radius: 4px; overflow: auto;">${error}</pre>
        </div>
      `;
    }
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
