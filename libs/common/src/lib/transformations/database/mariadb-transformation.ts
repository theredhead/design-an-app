import {
  DesignDocument,
  EntityDefinition,
  PropertyDefinition,
  RelationDefinition,
  ROW_IDENTITY_PROPERTY_TYPE,
  asEntityName,
  normalizeName,
} from '../../design-document';
import { Transformation } from '../transformation';

export class MariaDbTransformation implements Transformation<string> {
  name = 'MariaDB SQL Transformation';
  description = 'Transforms the design document into a MariaDB SQL script.';

  private scriptChumks: string[] = [];

  async apply(input: DesignDocument): Promise<string> {
    this.scriptChumks = [];
    this.writeEntities(input);
    this.writeHistoryTriggers(input);
    this.writeIndices(input);
    this.writeRelations(input);
    this.writeJunctionTables(input);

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
        const historySqlScript = this.writeEntity(input, historyEntity, true);
        this.scriptChumks.push(historySqlScript);
      }
    }
  }

  private writeJunctionTables(input: DesignDocument): void {
    const idName = input.rowIdentityName;
    const idType = this.mapRowIdentityToSqlType(input);

    for (const entity of input.entities.values()) {
      for (const relation of entity.relations) {
        if (
          relation.relationType !== 'one-to-many' &&
          relation.relationType !== 'many-to-many'
        ) {
          continue;
        }

        const tableName = `${entity.name}_has_${relation.name}`;
        const sourceColumn = normalizeName(`${entity.name}`);
        const targetColumn = normalizeName(`${relation.targetEntity}`);

        const sql = [
          `CREATE TABLE ${this.quoteName(tableName)} (`,
          `  ${this.quoteName(sourceColumn)} ${idType} NOT NULL,`,
          `  ${this.quoteName(targetColumn)} ${idType} NOT NULL,`,
          '  `sortOrder` INT NULL,',
          `  PRIMARY KEY (${this.quoteName(sourceColumn)}, ${this.quoteName(
            targetColumn
          )}),`,
          `  CONSTRAINT ${this.quoteName(
            `${tableName}_src_fk`
          )} FOREIGN KEY (${this.quoteName(
            sourceColumn
          )}) REFERENCES ${this.quoteName(entity.name)} (${this.quoteName(
            idName
          )})${this.fkDeleteUpdateClause(relation, true)},`,
          `  CONSTRAINT ${this.quoteName(
            `${tableName}_tgt_fk`
          )} FOREIGN KEY (${this.quoteName(
            targetColumn
          )}) REFERENCES ${this.quoteName(
            relation.targetEntity
          )} (${this.quoteName(idName)})${this.fkDeleteUpdateClause(relation)}`,
          ');',
        ].join('\n');

        this.scriptChumks.push(sql);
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
    entity: EntityDefinition,
    isHistoryTable = false
  ): string {
    const rowIdentitySqlType = this.mapRowIdentityToSqlType(document);
    let sql = `CREATE TABLE ${this.quoteName(entity.name)} (\n`;
    const columnDefs: string[] = [];
    if (isHistoryTable) {
      columnDefs.push(
        `  ${this.quoteSystemName('logId')} BIGINT UNSIGNED AUTO_INCREMENT`
      );
    }
    // Add primary key column (auto-increment only on base tables)
    const isAutoIncrement =
      document.rowIdentityType === 'uint64' && !isHistoryTable;
    columnDefs.push(
      `  ${this.quoteName(document.rowIdentityName)} ${rowIdentitySqlType} ${
        isAutoIncrement ? 'AUTO_INCREMENT' : ''
      }`
    );

    const baseEntity = entity.baseEntity
      ? document.entities.get(asEntityName(entity.baseEntity))
      : null;

    const properties = baseEntity
      ? [...baseEntity.properties, ...entity.properties]
      : entity.properties;

    for (const prop of properties) {
      const sqlType = this.mapPropertyTypeToSqlType(prop, document);
      columnDefs.push(`  ${this.quoteName(prop.name)} ${sqlType}`);
    }

    for (const relation of entity.relations.filter(
      (r) => r.relationType !== 'one-to-one'
    )) {
      // for (const fkPropName of relation.foreignKeyProperties || []) {
      const fkPropName = relation.name;
      const nullable = relation.isRequired ? 'NOT NULL' : 'NULL';
      columnDefs.push(
        `  ${this.quoteSystemName(
          fkPropName
        )} ${rowIdentitySqlType} ${nullable}`
      );
      // }
    }

    // add metadata columns if needed (e.g., createdAt, updatedAt)
    if (entity.audit) {
      columnDefs.push(
        `  ${this.quoteSystemName('createdAt')} DATETIME NOT NULL`
      );
      columnDefs.push(
        `  ${this.quoteSystemName('createdBy')} ${rowIdentitySqlType} NOT NULL`
      );
      columnDefs.push(`  ${this.quoteSystemName('updatedAt')} DATETIME NULL`);
      columnDefs.push(
        `  ${this.quoteSystemName('updatedBy')} ${rowIdentitySqlType} NULL`
      );
    }
    if (entity.softDelete) {
      columnDefs.push(`  ${this.quoteSystemName('deletedAt')} DATETIME NULL`);
      columnDefs.push(
        `  ${this.quoteSystemName('deletedBy')} ${rowIdentitySqlType} NULL`
      );
    }
    if (isHistoryTable) {
      columnDefs.push(`  ${this.quoteSystemName('modification')} VARCHAR(10)`);
    }
    if (entity.accessControl) {
      columnDefs.push(
        `  ${this.quoteSystemName('owner')} ${rowIdentitySqlType} NOT NULL`
      );
    }

    const primaryKey = isHistoryTable
      ? `PRIMARY KEY (${this.quoteSystemName('logId')})`
      : `PRIMARY KEY (${this.quoteName(document.rowIdentityName)})`;

    sql += [...columnDefs, `  ${primaryKey}`].join(',\n');
    sql += `\n);`;

    return sql;
  }
  private writeRelations(input: DesignDocument): void {
    // Relations can be handled here if needed
    for (const entity of input.entities.values()) {
      for (const relation of entity.relations.filter(
        (r) => r.relationType !== 'one-to-one'
      )) {
        const sqlScript = this.generateSqlScriptForRelation(
          input,
          entity,
          relation
        );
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
    document: DesignDocument,
    entity: EntityDefinition,
    relation: RelationDefinition
  ): string {
    // Foreign key column was generated in writeEntity as _<relation.name>
    const fkCol = this.quoteSystemName(relation.name);
    const targetId = this.quoteName(document.rowIdentityName);
    const target = this.quoteName(relation.targetEntity);
    const constraint = this.quoteName(`${entity.name}_${relation.name}_fk`);

    return `ALTER TABLE ${this.quoteName(
      entity.name
    )} ADD CONSTRAINT ${constraint} FOREIGN KEY (${fkCol}) REFERENCES ${target}(${targetId}) ${this.fkDeleteUpdateClause(
      relation
    )};`;
  }

  private writeHistoryTriggers(document: DesignDocument): void {
    for (const entity of document.entities.values()) {
      if (!entity.history || entity.abstract) {
        continue;
      }

      const logTable = `${entity.name}_log`;
      const columns = this.getEntityColumnNames(document, entity);
      const quotedColumns = columns.map((col) => this.quoteName(col));

      const buildValues = (rowAlias: 'NEW' | 'OLD') =>
        columns
          .map((col) =>
            col === '_modification'
              ? `'${rowAlias === 'NEW' ? 'INSERT' : 'DELETE'}'`
              : `${rowAlias}.${this.quoteName(col)}`
          )
          .join(', ');

      this.scriptChumks.push(
        `CREATE TRIGGER ${this.quoteName(
          `${entity.name}_history_ai`
        )} AFTER INSERT ON ${this.quoteName(
          entity.name
        )} FOR EACH ROW INSERT INTO ${this.quoteName(
          logTable
        )} (${quotedColumns.join(', ')}) VALUES (${buildValues('NEW')});`
      );

      this.scriptChumks.push(
        `CREATE TRIGGER ${this.quoteName(
          `${entity.name}_history_au`
        )} AFTER UPDATE ON ${this.quoteName(
          entity.name
        )} FOR EACH ROW INSERT INTO ${this.quoteName(logTable)} (${quotedColumns.join(
          ', '
        )}) VALUES (${columns
          .map((col) =>
            col === '_modification'
              ? `'UPDATE'`
              : `NEW.${this.quoteName(col)}`
          )
          .join(', ')});`
      );

      this.scriptChumks.push(
        `CREATE TRIGGER ${this.quoteName(
          `${entity.name}_history_ad`
        )} AFTER DELETE ON ${this.quoteName(
          entity.name
        )} FOR EACH ROW INSERT INTO ${this.quoteName(
          logTable
        )} (${quotedColumns.join(', ')}) VALUES (${buildValues('OLD')});`
      );
    }
  }

  private getEntityColumnNames(
    document: DesignDocument,
    entity: EntityDefinition
  ): string[] {
    const columns: string[] = [document.rowIdentityName];

    const baseEntity = entity.baseEntity
      ? document.entities.get(asEntityName(entity.baseEntity))
      : null;

    const properties = baseEntity
      ? [...baseEntity.properties, ...entity.properties]
      : entity.properties;

    columns.push(...properties.map((p) => p.name));

    for (const relation of entity.relations.filter(
      (r) => r.relationType !== 'one-to-one'
    )) {
      columns.push(`_${relation.name}`);
    }

    if (entity.audit) {
      columns.push('_createdAt', '_createdBy', '_updatedAt', '_updatedBy');
    }
    if (entity.softDelete) {
      columns.push('_deletedAt', '_deletedBy');
    }
    if (entity.history) {
      columns.push('_modification');
    }
    if (entity.accessControl) {
      columns.push('_owner');
    }

    return columns;
  }

  private fkDeleteUpdateClause(
    relation: Pick<RelationDefinition, 'onDelete' | 'onUpdate'>,
    forceCascadeForDelete = false
  ): string {
    const deleteAction = forceCascadeForDelete
      ? 'cascade'
      : relation.onDelete || 'restrict';
    const updateAction = relation.onUpdate || 'restrict';

    const deleteSql = this.mapDeleteAction(deleteAction);
    const updateSql = this.mapUpdateAction(updateAction);
    return `${deleteSql}${updateSql}`;
  }

  private mapDeleteAction(action: RelationDefinition['onDelete']): string {
    switch (action) {
      case 'cascade':
        return ' ON DELETE CASCADE';
      case 'set-null':
        return ' ON DELETE SET NULL';
      case 'restrict':
      default:
        return ' ON DELETE RESTRICT';
    }
  }

  private mapUpdateAction(action: RelationDefinition['onUpdate']): string {
    switch (action) {
      case 'cascade':
        return ' ON UPDATE CASCADE';
      case 'restrict':
      default:
        return ' ON UPDATE RESTRICT';
    }
  }

  private mapPropertyTypeToSqlType(
    prop: PropertyDefinition,
    doc: DesignDocument
  ): string {
    if (prop.type === ROW_IDENTITY_PROPERTY_TYPE) {
      return this.mapRowIdentityToSqlType(doc);
    }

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

  private mapRowIdentityToSqlType(doc: DesignDocument): string {
    return doc.rowIdentityType === 'uuid' ? 'CHAR(36)' : 'BIGINT UNSIGNED';
  }
}
