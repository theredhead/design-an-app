import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EntityEditorComponent } from './entity-editor.component';
import { EntityListComponent } from './entity-list/entity-list.component';

@Component({
  selector: 'app-editor-page',
  standalone: true,
  imports: [CommonModule, EntityListComponent, EntityEditorComponent],
  template: `
    <div class="entity-editor-layout">
      <app-entity-list
        (entitySelected)="onEntitySelected($event)"
      ></app-entity-list>
      <app-entity-editor></app-entity-editor>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        width: 100%;
      }

      .entity-editor-layout {
        display: flex;
        height: 100%;
        width: 100%;
        min-height: 0;
      }

      .entity-editor-layout app-entity-list {
        width: 300px;
        flex-shrink: 0;
        border-right: 1px solid #ddd;
        height: 100%;
      }

      .entity-editor-layout app-entity-editor {
        flex: 1;
        min-width: 0;
        height: 100%;
      }
    `,
  ],
})
export class EditorPageComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  onEntitySelected(entityName: string): void {
    const docId = this.route.snapshot.paramMap.get('docId') ?? 'current';
    this.router.navigate(['/doc', docId, 'editor', 'entity', entityName]);
  }
}
