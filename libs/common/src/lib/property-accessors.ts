import {
  type IPropertyAccessor,
  type PropertyValue,
  type IDataReader,
  type IDataWriter,
} from './design-document';

// @note: this file is just an idea on how to implement property accessors but should not be considered complete or accurate

/**
 * Base property accessor implementation
 */
export abstract class BasePropertyAccessor<TValue extends PropertyValue>
  implements IPropertyAccessor<TValue>
{
  abstract read(reader: IDataReader, propertyName: string): TValue;
  abstract write(
    writer: IDataWriter,
    propertyName: string,
    value: TValue
  ): void;
  abstract validate(value: TValue): boolean;
  abstract getDefaultValue(): TValue | null;
}

/**
 * String property accessor
 */
export class StringAccessor extends BasePropertyAccessor<string> {
  read(/*reader: IDataReader, propertyName: string*/): string {
    // Implementation would read from database
    return '';
  }

  write(/*writer: IDataWriter, propertyName: string, value: string*/): void {
    // Implementation would write to database
  }

  validate(value: string): boolean {
    return typeof value === 'string';
  }

  getDefaultValue(): string | null {
    return null;
  }
}

/**
 * Email property accessor with validation
 */
export class EmailAccessor extends BasePropertyAccessor<string> {
  private emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  read(/*reader: IDataReader, propertyName: string*/): string {
    return '';
  }

  write(/*writer: IDataWriter, propertyName: string, value: string*/): void {
    // Implementation would write to database
  }

  validate(value: string): boolean {
    return typeof value === 'string' && this.emailRegex.test(value);
  }

  getDefaultValue(): string | null {
    return null;
  }
}

/**
 * DateTime property accessor
 */
export class DateTimeAccessor extends BasePropertyAccessor<Date> {
  read(/*reader: IDataReader, propertyName: string*/): Date {
    return new Date();
  }

  write(/*writer: IDataWriter, propertyName: string, value: Date*/): void {
    // Implementation would write to database
  }

  validate(value: Date): boolean {
    return value instanceof Date && !isNaN(value.getTime());
  }

  getDefaultValue(): Date | null {
    return null;
  }
}

/**
 * Boolean property accessor
 */
export class BooleanAccessor extends BasePropertyAccessor<boolean> {
  read(/*reader: IDataReader, propertyName: string*/): boolean {
    return false;
  }

  write(/*writer: IDataWriter, propertyName: string, value: boolean*/): void {
    // Implementation would write to database
  }

  validate(value: boolean): boolean {
    return typeof value === 'boolean';
  }

  getDefaultValue(): boolean | null {
    return false;
  }
}

/**
 * Number property accessor
 */
export class NumberAccessor extends BasePropertyAccessor<number> {
  read(/*reader: IDataReader, propertyName: string*/): number {
    return 0;
  }

  write(/*writer: IDataWriter, propertyName: string, value: number*/): void {
    // Implementation would write to database
  }

  validate(value: number): boolean {
    return typeof value === 'number' && !isNaN(value);
  }

  getDefaultValue(): number | null {
    return null;
  }
}

/**
 * JSON property accessor
 */
export class JsonAccessor extends BasePropertyAccessor<object> {
  read(/*reader: IDataReader, propertyName: string*/): object {
    return {};
  }

  write(/*writer: IDataWriter, propertyName: string, value: object*/): void {
    // Implementation would write to database as JSON
  }

  validate(value: object): boolean {
    try {
      JSON.stringify(value);
      return true;
    } catch {
      return false;
    }
  }

  getDefaultValue(): object | null {
    return null;
  }
}
