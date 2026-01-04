import {
  DesignDocument,
  EntityDefinition,
  PropertyDefinition,
  ROW_IDENTITY_PROPERTY_TYPE,
} from './design-document';

/**
 * Database engine types supported by the transformation tool
 */
export type DatabaseEngine = 'postgresql' | 'mysql' | 'sqlite' | 'mssql';

/**
 * SQL data type mapping interface
 */
export interface SqlTypeMapping {
  [propertyType: string]: {
    [engine in DatabaseEngine]: string;
  };
}

/**
 * Default SQL type mappings for different property types
 */
export const defaultSqlTypeMappings: SqlTypeMapping = {
  string: {
    postgresql: 'TEXT',
    mysql: 'TEXT',
    sqlite: 'TEXT',
    mssql: 'NVARCHAR(MAX)',
  },
  email: {
    postgresql: 'VARCHAR(255)',
    mysql: 'VARCHAR(255)',
    sqlite: 'TEXT',
    mssql: 'NVARCHAR(255)',
  },
  datetime: {
    postgresql: 'TIMESTAMP',
    mysql: 'DATETIME',
    sqlite: 'TEXT',
    mssql: 'DATETIME2',
  },
  boolean: {
    postgresql: 'BOOLEAN',
    mysql: 'BOOLEAN',
    sqlite: 'INTEGER',
    mssql: 'BIT',
  },
  number: {
    postgresql: 'NUMERIC',
    mysql: 'DECIMAL',
    sqlite: 'REAL',
    mssql: 'DECIMAL',
  },
  json: {
    postgresql: 'JSONB',
    mysql: 'JSON',
    sqlite: 'TEXT',
    mssql: 'NVARCHAR(MAX)',
  },
};

/**
 * Transforms a design document into SQL schema for a specific database engine
 */
export class SchemaTransformer {
  constructor(
    private engine: DatabaseEngine,
    private typeMappings: SqlTypeMapping = defaultSqlTypeMappings
  ) {}

  /**
   * Generates SQL CREATE TABLE statements for all entities in the design document
   */
  public generateSchema(doc: DesignDocument): string {
    const statements: string[] = [];

    for (const [, entity] of doc.entities) {
      statements.push(this.generateTableStatement(doc, entity));
    }

    return statements.join('\n\n');
  }

  /**
   * Generates a CREATE TABLE statement for a single entity
   */
  private generateTableStatement(
    doc: DesignDocument,
    entity: EntityDefinition
  ): string {
    const tableName = this.toTableName(entity.name);
    const columns: string[] = [];

    // Add primary key
    columns.push(this.buildPrimaryKeyColumn(doc));

    // Add entity properties
    for (const prop of entity.properties) {
      columns.push(this.generateColumnDefinition(doc, prop));
    }

    // Add audit properties
    if (entity.audit) {
      columns.push(`createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP`);
      columns.push(`createdBy VARCHAR(255)`);
      columns.push(`updatedAt TIMESTAMP`);
      columns.push(`updatedBy VARCHAR(255)`);
    }

    // Add soft delete properties
    if (entity.softDelete) {
      columns.push(`isDeleted BOOLEAN NOT NULL DEFAULT FALSE`);
      columns.push(`deletedAt TIMESTAMP`);
      columns.push(`deletedBy VARCHAR(255)`);
    }

    const sql = `CREATE TABLE ${tableName} (\n  ${columns.join(',\n  ')}\n);`;

    // Add comment if description exists
    const comment = entity.description
      ? `\nCOMMENT ON TABLE ${tableName} IS '${entity.description.replace(
          /'/g,
          "''"
        )}';`
      : '';

    return sql + comment;
  }

  /**
   * Generates a column definition for a property
   */
  private generateColumnDefinition(
    doc: DesignDocument,
    prop: PropertyDefinition
  ): string {
    if (prop.type === ROW_IDENTITY_PROPERTY_TYPE) {
      const identitySql = this.resolveRowIdentitySqlType(doc);
      const nullable = prop.isNullable ? '' : ' NOT NULL';
      const unique = prop.isUnique ? ' UNIQUE' : '';
      return `${prop.name} ${identitySql}${nullable}${unique}`;
    }

    const propertyType = doc.propertyTypes.get(prop.type);
    if (!propertyType) {
      throw new Error(`Property type ${prop.type} not found`);
    }

    const sqlType = this.typeMappings[prop.type]?.[this.engine] || 'TEXT';
    const nullable = prop.isNullable ? '' : ' NOT NULL';
    const unique = prop.isUnique ? ' UNIQUE' : '';

    return `${prop.name} ${sqlType}${nullable}${unique}`;
  }

  /**
   * Converts entity name to table name (snake_case)
   */
  private toTableName(entityName: string): string {
    return entityName
      .replace(/([A-Z])/g, '_$1')
      .toLowerCase()
      .slice(1);
  }

  /**
   * Generates migration scripts for schema updates
   */
  public generateMigration(
    _oldDoc: DesignDocument,
    _newDoc: DesignDocument
  ): string {
    void _oldDoc;
    void _newDoc;
    // This would compare old and new schemas and generate ALTER TABLE statements
    // For now, just returns a placeholder
    return '-- Migration script placeholder';
  }

  private resolveRowIdentitySqlType(doc: DesignDocument): string {
    if (doc.rowIdentityType === 'uuid') {
      switch (this.engine) {
        case 'postgresql':
          return 'UUID';
        case 'mysql':
          return 'CHAR(36)';
        case 'sqlite':
          return 'TEXT';
        case 'mssql':
          return 'UNIQUEIDENTIFIER';
      }
    }

    // uint64
    switch (this.engine) {
      case 'postgresql':
        return 'BIGINT';
      case 'mysql':
        return 'BIGINT UNSIGNED';
      case 'sqlite':
        return 'INTEGER';
      case 'mssql':
        return 'BIGINT';
    }
  }

  private buildPrimaryKeyColumn(doc: DesignDocument): string {
    const name = doc.rowIdentityName;
    if (doc.rowIdentityType === 'uuid') {
      switch (this.engine) {
        case 'postgresql':
          return `${name} UUID PRIMARY KEY DEFAULT gen_random_uuid()`;
        case 'mysql':
          return `${name} CHAR(36) PRIMARY KEY DEFAULT (UUID())`;
        case 'sqlite':
          return `${name} TEXT PRIMARY KEY`;
        case 'mssql':
          return `${name} UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID()`;
      }
    }

    // uint64
    switch (this.engine) {
      case 'postgresql':
        return `${name} BIGINT PRIMARY KEY GENERATED BY DEFAULT AS IDENTITY`;
      case 'mysql':
        return `${name} BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT`;
      case 'sqlite':
        return `${name} INTEGER PRIMARY KEY AUTOINCREMENT`;
      case 'mssql':
        return `${name} BIGINT PRIMARY KEY IDENTITY(1,1)`;
    }
  }
}
