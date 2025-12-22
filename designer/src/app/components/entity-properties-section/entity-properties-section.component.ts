import { Component, input, output, inject } from '@angular/core';
import {
  EntityDefinition,
  PropertyDefinition,
  asPropertyName,
  asPropertyTypeName,
} from '@platform/common';
import { DesignService } from '../../services/design.service';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-entity-properties-section',
  standalone: true,
  templateUrl: './entity-properties-section.component.html',
  styleUrls: ['./entity-properties-section.component.scss'],
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
  ],
})
export class EntityPropertiesSectionComponent {
  entity = input<EntityDefinition>({} as EntityDefinition);
  selectedProperty = input<PropertyDefinition | null>(null);
  selectProperty = output<{ property: PropertyDefinition }>();
  addProperty = output<void>();
  private readonly designService = inject(DesignService);

  get propertyColumns() {
    return this.entity().isSystemEntity
      ? ['name', 'type', 'nullable', 'unique']
      : ['name', 'type', 'nullable', 'unique', 'actions'];
  }

  isSelected(prop: PropertyDefinition): boolean {
    return this.selectedProperty() === prop;
  }

  onAddProperty(): void {
    const entity = this.entity();
    if (!entity || entity.isSystemEntity) return;
    const baseName = 'new_property';
    let name = baseName;
    let counter = 1;
    const existingNames = new Set<string>(
      entity.properties.map(
        (p: PropertyDefinition) => p.name as unknown as string
      )
    );
    while (existingNames.has(name)) {
      name = `${baseName}_${counter++}`;
    }
    const property: PropertyDefinition = {
      displayName: '',
      name: asPropertyName(name),
      labelText: '',
      helpText: '',
      description: '',
      type: asPropertyTypeName('string'),
      isNullable: false,
      isUnique: false,
      validators: [],
    };
    this.designService.addProperty(entity.name, property);
  }

  onDeleteProperty(index: number): void {
    const entity = this.entity();
    if (!entity || entity.isSystemEntity) return;
    if (confirm('Delete this property?')) {
      this.designService.deleteProperty(entity.name, index);
    }
  }

  onSelectProperty(property: PropertyDefinition): void {
    this.selectProperty.emit({ property });
  }
}
