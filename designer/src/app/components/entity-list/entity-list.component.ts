import {
  Component,
  Output,
  EventEmitter,
  computed,
  inject,
} from '@angular/core';
import type { Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { DesignService } from '../../services/design.service';
import { asEntityName } from '@platform/common';
import type { EntityDefinition } from '@platform/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-entity-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatListModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './entity-list.component.html',
  styleUrls: ['./entity-list.component.scss'],
})
export class EntityListComponent {
  @Output() entitySelected = new EventEmitter<string>();

  private designService = inject(DesignService);
  showAttributeBadges = false;
  entities: Signal<EntityDefinition[]> = computed(() =>
    Array.from(this.designService.document().entities.values())
  );
  selectedEntity: Signal<EntityDefinition | null> =
    this.designService.selectedEntity;

  onSelectEntity(entityName: string): void {
    this.entitySelected.emit(entityName);
  }

  onAddEntity(): void {
    const baseName = 'new_entity';
    let name = baseName;
    let counter = 1;
    const existingNames = new Set(this.entities().map((e) => e.name));
    let candidate = asEntityName(name);
    while (existingNames.has(candidate)) {
      name = `${baseName}_${counter++}`;
      candidate = asEntityName(name);
    }
    this.designService.addEntity(candidate);
    this.onSelectEntity(candidate);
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
    }
  }
}
