import { Component, inject, input } from '@angular/core';
import { normalizeName } from '@platform/common';
import type { InspectorSelection } from '../inspector-selection.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { DesignService } from '../../services/design.service';

@Component({
  selector: 'app-document-inspector',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
  ],
  templateUrl: './document-inspector.component.html',
  styleUrls: ['./document-inspector.component.scss'],
})
export class DocumentInspectorComponent {
  selection = input<Extract<InspectorSelection, { type: 'document' }> | null>(
    null
  );

  private designService = inject(DesignService);

  onChange(): void {
    this.designService.markModified();
  }

  onNameChange(value: string): void {
    const sel = this.selection();
    if (!sel) return;
    sel.data.name = normalizeName(value || 'Design');
    this.onChange();
  }
}
