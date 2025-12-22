import { Directive } from '@angular/core';
import { MatInput } from '@angular/material/input';

// Applies MatInput via a project-owned directive for consistent usage.
@Directive({
  selector: 'input[materialInput], textarea[materialInput]',
  standalone: true,
  hostDirectives: [
    {
      directive: MatInput,
      inputs: [
        'disabled',
        'readonly',
        'required',
        'type',
        'placeholder',
        'name',
        'value',
      ],
    },
  ],
})
export class MaterialInputDirective {}
