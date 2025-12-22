import {
  DesignDocument,
  EntityDefinition,
  PropertyDefinition,
  RelationDefinition,
  asEntityName,
} from '../../design-document';
import { Transformation } from '../transformation';

export class MariaDbTransformation implements Transformation<string> {
  name = 'MariaDB SQL Transformation';
  description = 'Transforms the design document into a MariaDB SQL script.';

  private scriptChumks: string[] = [];

  async apply(input: DesignDocument): Promise<string> {
    this.scriptChumks = [];
    this.writeEntities(input);
    this.writeIndices(input);
    this.writeRelations(input);

    return this.scriptChumks.join('\n');
  }

  private writeEntities(input: DesignDocument): void {
    for (const entity of input.entities.values()) {
      if (entity.abstract) {
        continue; // skip abstract entities
      }
      const sqlScript = this.writeEntity(input, entity);
      this.scriptChumks.push(sqlScript);

      if (entity.history) {
        const historyEntity: EntityDefinition = {
          ...entity,
          name: asEntityName(`${entity.name}_log`),
          isRootEntity: false,
          isSystemEntity: true,
          abstract: false,
        };
        const historySqlScript = this.writeEntity(input, historyEntity);
        this.scriptChumks.push(historySqlScript);
      }
    }
  }
  private writeIndices(input: DesignDocument): void {
    for (const entity of input.entities.values()) {
      for (const index of entity.indices) {
        const sqlScript = this.writeIndex(entity, index);
        if (sqlScript) {
          this.scriptChumks.push(sqlScript);
        }
      }
    }
  }

  quoteName(name: string): string {
    return `\`${name}\``;
  }
  quoteSystemName(name: string): string {
    return this.quoteName(`_${name}`);
  }

  private writeEntity(
    document: DesignDocument,
    entity: EntityDefinition
  ): string {
    const refType = document.rowIdentityType;
    let sql = `CREATE TABLE ${this.quoteName(entity.name)} (\n`;
    const columnDefs: string[] = [];
    // Add primary key column
    const isAutoIncrement = document.rowIdentityType
      .toLowerCase()
      .includes('int');
    columnDefs.push(
      `  ${this.quoteName(document.rowIdentityName)} ${
        document.rowIdentityType
      } PRIMARY KEY ${isAutoIncrement ? 'AUTO_INCREMENT' : ''}`
    );

    const baseEntity = entity.baseEntity
      ? document.entities.get(asEntityName(entity.baseEntity))
      : null;

    const properties = baseEntity
      ? [...baseEntity.properties, ...entity.properties]
      : entity.properties;

    for (const prop of properties) {
      const sqlType = this.mapPropertyTypeToSqlType(prop);
      columnDefs.push(`  ${this.quoteName(prop.name)} ${sqlType}`);
    }

    for (const relation of entity.relations.filter(
      (r) => r.relationType !== 'one-to-one'
    )) {
      for (const fkPropName of relation.foreignKeyProperties || []) {
        const nullable = relation.isRequired ? 'NOT NULL' : 'NULL';
        columnDefs.push(
          `  ${this.quoteName(fkPropName)} ${refType} ${nullable}`
        );
      }
    }

    // add metadata columns if needed (e.g., createdAt, updatedAt)
    if (entity.audit) {
      columnDefs.push(
        `  ${this.quoteSystemName('createdAt')} DATETIME NOT NULL`
      );
      columnDefs.push(
        `  ${this.quoteSystemName('createdBy')} ${refType} NOT NULL`
      );
      columnDefs.push(`  ${this.quoteSystemName('updatedAt')} DATETIME NULL`);
      columnDefs.push(`  ${this.quoteSystemName('updatedBy')} ${refType} NULL`);
    }
    if (entity.softDelete) {
      columnDefs.push(`  ${this.quoteSystemName('deletedAt')} DATETIME NULL`);
      columnDefs.push(`  ${this.quoteSystemName('deletedBy')} ${refType} NULL`);
    }
    if (entity.history) {
      // also create history table.
      columnDefs.push(`  ${this.quoteSystemName('version')} INT`);
    }
    if (entity.accessControl) {
      columnDefs.push(`  ${this.quoteSystemName('owner')} ${refType} NOT NULL`);
    }

    sql += columnDefs.join(',\n');
    sql += `\n);`;

    return sql;
  }
  private writeRelations(input: DesignDocument): void {
    // Relations can be handled here if needed
    for (const entity of input.entities.values()) {
      for (const relation of entity.relations) {
        const sqlScript = this.generateSqlScriptForRelation(entity, relation);
        if (sqlScript) {
          this.scriptChumks.push(sqlScript);
        }
      }
    }
  }

  private writeIndex(
    entity: EntityDefinition,
    index: { name: string; properties: string[]; sortOrder: 'asc' | 'desc' }
  ): string {
    if (!index.properties?.length) {
      return '';
    }
    const cols = index.properties.map((p) => this.quoteName(p)).join(', ');
    const order = index.sortOrder === 'desc' ? 'DESC' : 'ASC';
    return `CREATE INDEX ${this.quoteName(index.name)} ON ${this.quoteName(
      entity.name
    )} (${cols} ${order});`;
  }

  private generateSqlScriptForRelation(
    entity: EntityDefinition,
    relation: RelationDefinition
  ): string {
    if (!relation.foreignKeyProperties?.length) {
      return '';
    }

    const fkCols = relation.foreignKeyProperties
      .map((p) => this.quoteName(p))
      .join(', ');
    const target = this.quoteName(relation.targetEntity);
    const constraint = this.quoteName(`${entity.name}_${relation.name}_fk`);

    return `ALTER TABLE ${this.quoteName(
      entity.name
    )} ADD CONSTRAINT ${constraint} FOREIGN KEY (${fkCols}) REFERENCES ${target};`;
  }

  private mapPropertyTypeToSqlType(prop: PropertyDefinition): string {
    const propType = (prop.type || '').toLowerCase();
    switch (propType) {
      case 'string':
        return 'VARCHAR(255)';
      case 'text':
        return 'TEXT';
      case 'number':
      case 'integer':
        return 'INT';
      case 'float':
      case 'decimal':
        return 'DECIMAL(10,2)';
      case 'boolean':
        return 'BOOLEAN';
      case 'date':
        return 'DATE';
      case 'datetime':
      case 'timestamp':
        return 'DATETIME';
      case 'json':
        return 'JSON';
      case 'uuid':
        return 'CHAR(36)';
      default:
        return 'VARCHAR(255)';
    }
  }
}
