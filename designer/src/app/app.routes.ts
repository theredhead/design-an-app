import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    redirectTo: 'design/editor',
    pathMatch: 'full',
  },
  {
    path: 'design/editor',
    children: [],
  },
  {
    path: 'design/editor/entity/:entityName',
    children: [],
  },
  {
    path: 'design/editor/entity/:entityName/property/:propertyName',
    children: [],
  },
  {
    path: 'design/editor/entity/:entityName/relation/:relationName',
    children: [],
  },
  {
    path: 'design/schema',
    children: [],
  },
  {
    path: 'design/schema/entity/:entityName',
    children: [],
  },
  {
    path: 'design/json',
    children: [],
  },
];
