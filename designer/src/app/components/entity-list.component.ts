import {
  Component,
  Output,
  EventEmitter,
  computed,
  inject,
  Signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatCardModule } from '@angular/material/card';
import { DesignService } from '../services/design.service';
import { EntityDefinition, asEntityName } from '@platform/common';

@Component({
  selector: 'app-entity-list',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatCardModule,
  ],
  template: `
    <mat-card>
      <mat-card-header>
        <mat-card-title>
          <div
            class="header"
            style="display: flex; justify-content: space-between; align-items: center; width: 100%;"
          >
            <span>Entities</span>
          </div>
        </mat-card-title>
        <button
          mat-icon-button
          (click)="onAddEntity()"
          style="margin-left: auto;"
        >
          <mat-icon>add</mat-icon>
        </button>
      </mat-card-header>
      <mat-card-content>
        @if (entities().length > 0) {
        <mat-nav-list>
          @for (entity of entities(); track entity.name) {
          <mat-list-item
            [class.selected]="selectedEntity()?.name === entity.name"
            (click)="onSelectEntity(entity.name)"
          >
            <div matListItemTitle>{{ entity.displayName || entity.name }}</div>
            <div matListItemLine>
              <span class="entity-badges">
                @if (entity.isSystemEntity) {
                <span class="badge system">System</span>
                } @if (entity.audit) {
                <span class="badge">Audit</span>
                } @if (entity.history) {
                <span class="badge">History</span>
                } @if (entity.softDelete) {
                <span class="badge">Soft Delete</span>
                } @if (entity.accessControl) {
                <span class="badge">Access Control</span>
                }
              </span>
            </div>
            @if (!entity.isSystemEntity) {
            <button
              mat-icon-button
              matListItemMeta
              (click)="onDeleteEntity(entity.name, $event)"
            >
              <mat-icon>delete</mat-icon>
            </button>
            }
          </mat-list-item>
          }
        </mat-nav-list>
        } @if (entities().length === 0) {
        <div class="empty-state">
          <mat-icon>folder_open</mat-icon>
          <p>No entities yet</p>
          <button mat-raised-button color="primary" (click)="onAddEntity()">
            Create First Entity
          </button>
        </div>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        height: 100%;
      }

      mat-card {
        display: flex;
        flex-direction: column;
        height: 100%;
      }

      mat-card-content {
        flex: 1;
        overflow-y: auto;
        padding: 8px !important;
      }

      .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
      }

      mat-nav-list {
        padding-top: 0 !important;
      }

      mat-list-item {
        border-radius: 0 !important;
        height: auto !important;
        min-height: 48px !important;
        padding: 6px 8px !important;
      }

      .selected {
        background: #1976d2 !important;
        color: #fff !important;
      }

      .entity-name {
        font-size: 0.85rem;
        color: rgba(0, 0, 0, 0.6);
        font-family: monospace;
      }

      .entity-badges {
        display: flex;
        gap: 4px;
        flex-wrap: wrap;
        margin-top: 4px;
      }

      .badge {
        font-size: 10px;
        padding: 2px 6px;
        border-radius: 3px;
        background-color: #e0e0e0;
        color: #666;
        white-space: nowrap;
      }

      .badge.system {
        background-color: #bbdefb;
        color: #1976d2;
      }

      .empty-state {
        text-align: center;
        padding: 40px 20px;
        color: #999;
      }

      .empty-state mat-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        color: #ddd;
      }
    `,
  ],
})
export class EntityListComponent {
  @Output() entitySelected = new EventEmitter<string>();

  // Services
  private designService = inject(DesignService);

  // Computed signals
  entities: Signal<EntityDefinition[]> = computed(() =>
    Array.from(this.designService.document().entities.values())
  );
  selectedEntity: Signal<EntityDefinition | null> =
    this.designService.selectedEntity;

  onSelectEntity(entityName: string): void {
    this.designService.selectEntity(entityName);
    this.entitySelected.emit(entityName);
  }

  onAddEntity(): void {
    // Create a new entity with a temporary unique name
    const baseName = 'new_entity';
    let name = baseName;
    let counter = 1;
    const existingNames = new Set(this.entities().map((e) => e.name));
    let entityName = asEntityName(name);
    while (existingNames.has(entityName)) {
      name = `${baseName}_${counter++}`;
      entityName = asEntityName(name);
    }
    this.designService.addEntity(entityName, {
      description: '',
      audit: true,
      softDelete: true,
    });
    this.onSelectEntity(entityName);
  }

  onDeleteEntity(entityName: string, event: Event): void {
    event.stopPropagation();
    const entity = this.entities().find((e) => e.name === entityName);
    if (entity?.isSystemEntity) {
      alert('Cannot delete system entities');
      return;
    }
    if (confirm(`Delete entity "${entityName}"?`)) {
      this.designService.deleteEntity(entityName);
      // State management will handle clearing selection if deleted entity was selected
    }
  }
}
