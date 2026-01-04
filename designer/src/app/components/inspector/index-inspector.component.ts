import {
  Component,
  ElementRef,
  ViewChild,
  input,
  output,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import type { InspectorSelection } from '../inspector-selection.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  MatChipsModule,
  type MatChipInputEvent,
} from '@angular/material/chips';
import {
  MatAutocompleteModule,
  type MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { MatOptionModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { normalizeName } from '@platform/common';

@Component({
  selector: 'app-index-inspector',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCheckboxModule,
    MatInputModule,
    MatFormFieldModule,
    MatChipsModule,
    MatAutocompleteModule,
    MatOptionModule,
    MatSelectModule,
  ],
  templateUrl: './index-inspector.component.html',
})
export class IndexInspectorComponent implements OnChanges {
  selection = input<Extract<InspectorSelection, { type: 'index' }> | null>(
    null
  );
  propertyOptions = input<string[]>([]);
  readOnly = input(false);
  save = output<InspectorSelection | null>();
  deselect = output<void>();

  readonly separatorKeys = [ENTER, COMMA];

  @ViewChild('propertyInput') propertyInput?: ElementRef<HTMLInputElement>;

  displayNameInput = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selection']) {
      const sel = this.selection();
      this.displayNameInput = sel?.data?.displayName || sel?.data?.name || '';
    }
  }

  onSave() {
    if (this.readOnly()) return;
    this.ensureName();
    this.save.emit(this.selection());
  }

  onDisplayNameBlur(): void {
    if (this.readOnly()) return;
    const sel = this.selection();
    if (sel?.type === 'index' && sel.data) {
      sel.data.displayName = this.displayNameInput;
      const normalized = normalizeName(this.displayNameInput || 'index');
      sel.data.name = normalized;
      this.onSave();
    }
  }

  onDeselect() {
    this.deselect.emit();
  }

  get availableProperties(): string[] {
    const selected = this.selection()?.data?.properties ?? [];
    return (this.propertyOptions() || []).filter(
      (option) => !selected.includes(option)
    );
  }

  addProperty(event: MatChipInputEvent): void {
    if (this.readOnly()) {
      this.clearChipInput(event);
      return;
    }
    const sel = this.selection();
    const value = (event.value || '').trim();

    if (!sel?.data || !value) {
      this.clearChipInput(event);
      return;
    }

    if (!sel.data.properties) {
      sel.data.properties = [];
    }

    if (!sel.data.properties.includes(value)) {
      sel.data.properties = [...sel.data.properties, value];
      this.onSave();
    }

    this.clearChipInput(event);
  }

  selectProperty(event: MatAutocompleteSelectedEvent | string): void {
    if (this.readOnly()) {
      this.resetInput();
      return;
    }
    const value = typeof event === 'string' ? event : event.option.value;
    const sel = this.selection();
    if (!sel?.data || !value) {
      this.resetInput();
      return;
    }

    if (!sel.data.properties) {
      sel.data.properties = [];
    }

    if (!sel.data.properties.includes(value)) {
      sel.data.properties = [...sel.data.properties, value];
      this.onSave();
    }

    this.resetInput();
  }

  removeProperty(index: number): void {
    if (this.readOnly()) return;
    const sel = this.selection();
    if (!sel?.data?.properties) return;

    sel.data.properties = sel.data.properties.filter(
      (_prop: string, i: number) => i !== index
    );
    this.onSave();
  }

  onSortOrderChange(sortOrder: 'asc' | 'desc'): void {
    if (this.readOnly()) return;
    const sel = this.selection();
    if (sel?.type !== 'index' || !sel.data) return;
    sel.data.sortOrder = sortOrder;
    this.onSave();
  }

  onUniqueChange(unique: boolean): void {
    if (this.readOnly()) return;
    const sel = this.selection();
    if (sel?.type !== 'index' || !sel.data) return;
    sel.data.unique = unique;
    if (unique) {
      sel.data.clustered = false;
    }
    this.onSave();
  }

  onClusteredChange(clustered: boolean): void {
    if (this.readOnly()) return;
    const sel = this.selection();
    if (sel?.type !== 'index' || !sel.data) return;
    sel.data.clustered = clustered;
    if (clustered) {
      sel.data.unique = false;
    }
    this.onSave();
  }

  private resetInput(): void {
    if (this.propertyInput) {
      this.propertyInput.nativeElement.value = '';
    }
  }

  private clearChipInput(event: MatChipInputEvent): void {
    if (event.chipInput) {
      event.chipInput.clear();
    }
    this.resetInput();
  }

  private ensureName(force = false) {
    if (this.readOnly()) return;
    const sel = this.selection();
    if (sel?.type !== 'index' || !sel.data) return;
    const base = sel.data.name || sel.data.properties?.[0] || 'index';
    const normalized = normalizeName(`idx ${base}`);
    if (force || !sel.data.name || sel.data.name.length === 0) {
      sel.data.name = normalized;
    }
  }
}
