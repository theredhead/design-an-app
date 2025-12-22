import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { DesignService } from '../../services/design.service';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-json-view',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './json-view.component.html',
  styleUrls: ['./json-view.component.scss'],
})
export class JsonViewComponent {
  private designService = inject(DesignService);

  propertyTypeCount = computed(
    () => this.designService.document().propertyTypes.size
  );

  formattedJson = computed(() => {
    const doc = this.designService.getCurrentDocument();
    const serializable = {
      ...doc,
      entities: Object.fromEntries(doc.entities),
      propertyTypes: Object.fromEntries(doc.propertyTypes),
    };
    return JSON.stringify(serializable, null, 2);
  });

  entityCount = computed(
    () => Array.from(this.designService.document().entities.values()).length
  );

  jsonSize = computed(() => {
    const bytes = new Blob([this.formattedJson()]).size;
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  });

  async copyToClipboard(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.formattedJson());
    } catch {
      // no-op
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
  }
}
