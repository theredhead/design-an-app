import type { Routes } from '@angular/router';
import { EditorPageComponent } from './components/editor-page.component';
import { JsonViewComponent } from './components/json-view/json-view.component';
import { SchemaVisualComponent } from './components/schema-visual/schema-visual.component';
import { TransformationsComponent } from './components/transformations/transformations.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'doc/current/editor' },
  {
    path: 'doc/:docId/editor',
    pathMatch: 'full',
    component: EditorPageComponent,
  },
  {
    path: 'doc/:docId/editor/entity/:entityName',
    component: EditorPageComponent,
  },
  {
    path: 'doc/:docId/editor/entity/:entityName/property/:propertyName',
    component: EditorPageComponent,
  },
  {
    path: 'doc/:docId/editor/entity/:entityName/relation/:relationName',
    component: EditorPageComponent,
  },
  {
    path: 'doc/:docId/editor/entity/:entityName/index/:indexName',
    component: EditorPageComponent,
  },
  { path: 'doc/:docId/schema', component: SchemaVisualComponent },
  { path: 'doc/:docId/transform', component: TransformationsComponent },
  { path: 'doc/:docId/json', component: JsonViewComponent },
  { path: '**', redirectTo: 'doc/current/editor' },
];
