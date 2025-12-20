// InspectorSelection type for inspector-panel and entity-editor communication
export type InspectorSelection =
  | { type: 'entity'; data: any; entityName?: string; index?: number }
  | { type: 'property'; data: any; entityName: string; index: number }
  | { type: 'relation'; data: any; entityName: string; index: number }
  | { type: 'index'; data: any; entityName: string; index: number }
  | { type: 'document'; data: any };
