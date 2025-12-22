import { DesignDocument } from '../design-document';

export interface Transformation<T> {
  name: string;
  description?: string;
  apply: (input: DesignDocument) => T | Promise<T>;
}
