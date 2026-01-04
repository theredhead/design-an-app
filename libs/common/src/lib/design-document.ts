/**
 * Defines an index on an entity.
 */
export interface EntityIndexDefinition {
  displayName?: string;
  name: string;
  properties: string[];
  sortOrder: 'asc' | 'desc';
  unique?: boolean;
  clustered?: boolean;
}
/*

I am designing a platform designer where i want to allow the user to design entities with properties and relations and the output is a document describing a database in detail but without any dependency on any particular database engine. The design document can then be transformed into a working database schema in a specific database engine (e.g. postgresql, mysql, sqlite, etc) using a transformation tool.

The end goal is to allow domain experts who are not necessarily database experts to be able to design the data model for their application in a way that can be transformed into a working database schema in a specific database engine. a default backoffice web application (Angular frontend with NestJS backend) will be provided that can read the design document and provide CRUD operations on the entities defined in the design document, behind keycloak validated membership and with access control applied per record. This way the domain experts can focus on the data model and business logic without having to worry about the details of the database engine, and fancier "apps" can be built on top of that standard backend, while reusing the same data model and access control logic.

The design document will be a JSON or YAML document that describes the entities, properties and relations in a way that is independent of any particular database engine.

entities will be represented as tables in the database, properties are one or more columns interpreted by accessor classes conforming to an interface similar to IPropertyAccessor I sketched out below

The designer will allow defining property types (string, number, date, boolean, email, url, markdown, json, xml, blob, etc) and each property type will have an accessor class that knows how to read/write/validate values of that type from/to the database.

The design document will define entities with properties of those types and relations between entities (one-to-one, one-to-many, many-to-one, many-to-many). every entity will have a primary key property (default name: _rowId) of type string (UUID) or unsigned int64 depending on the setting.

for entities that have audit/history/softDelete/accessControl flags set, additional properties will be automatically added to the entity to support those features:
- audit adds: createdAt, createdBy, updatedAt, updatedBy
- history adds triggers to log changes to a history table with the same properties as the main entity plus changedAt, changedBy, changeType and a version number counter
- softDelete adds: isDeleted, deletedAt, deletedBy
- accessControl adds: owner, group, permissions (this will be used in conjunction with the RecordAccessControl entity defined below)

relationships will be defined with foreign key properties in the source entity pointing to the target entity's primary key. for one-to-many and many-to-many relations, a junction table/entity will be created automatically named '{parent}_has_{relation}' and it will add a simple order property to allow manual ordering of the relations.

The design document will be used to generate the actual database schema in a specific database engine (e.g. PostgreSQL, MySQL, SQLite, etc) by mapping the property types to appropriate column types in that engine. (this will be done using a transformation commandline tool that reads the design document and generates the schema migration scripts for the target database engine).

the designer will have it's own NestJS backend that serves the design document and allows CRUD operations on the entities defined in the design document, but also uses the transformation tool to show the user previews of the generated schema.

the transformation tool will eventually be able to perform other kinds of transformations too, e.g. generate TypeScript interfaces for the entities, generate ORM models (e.g. TypeORM, Prisma, Sequelize, etc), generate API endpoints (e.g. REST, GraphQL, etc) and so on.

There will be one single backend (NestJS) that talks to the actual database and exposes data transfer objects (DTOs) and allows CRUD operations on the entities defined in the design document, behind keycloak validated membership and with access control applied per record. This main backend will be standard, use the design document to know what entities/properties/relations exist and enforce access control based on the RecordAccessControl entity defined below.

the main backend will be the only one talking directly to the database, ever. it will also handle membership validation against Keycloak and enforce access control based on the RecordAccessControl entity defined below.

All business logic will be implemented in "services" that talk to that backend.
All "apps" will talk to that main backend through their own specific backend service.

*/

// Placeholder interfaces for IDataReader and IDataWriter, which would be defined elsewhere and wrap the actual database engine's reader and writer.
export type IDataReader = object;
export type IDataWriter = object;

// Naming convention types
export type NamingConvention = 'kebab-case';

// Naming utility functions
/**
 * Normalize a display name into a URL-safe kebab-case slug.
 * All callers share this unified behavior; legacy convention parameter is ignored.
 */
export function normalizeName(
  displayName: string,
  _convention: NamingConvention = 'kebab-case'
): string {
  void _convention;
  if (!displayName) return '';

  // Strip accents, replace non-alphanumerics with hyphens, collapse duplicates
  const ascii = displayName
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\p{M}/gu, '');

  return ascii
    .trim()
    .replace(/[_\s]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/[^a-zA-Z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

// Branded types for type-safe dictionary keys
export type PropertyTypeName = string & {
  readonly __brand: 'PropertyTypeName';
};
export const ROW_IDENTITY_PROPERTY_TYPE = 'rowIdentity' as PropertyTypeName;
export type EntityName = string & { readonly __brand: 'EntityName' };
export type PropertyName = string & { readonly __brand: 'PropertyName' };

// Helper to create branded strings
export function asPropertyTypeName(name: string): PropertyTypeName {
  return name as PropertyTypeName;
}
export function asEntityName(name: string): EntityName {
  return name as EntityName;
}
export function asPropertyName(name: string): PropertyName {
  return name as PropertyName;
}

// Base type for all property values
export type PropertyValue = string | number | boolean | Date | null | object;

export interface IPropertyAccessor<TValue extends PropertyValue> {
  read(reader: IDataReader, propertyName: string): TValue;
  write(writer: IDataWriter, propertyName: string, value: TValue): void;
  validate(value: TValue): boolean;
  getDefaultValue(): TValue | null;
}

export class DesignDocument {
  public name = 'Design';
  public description = 'Database Design Document';
  public version = '1.0.0';
  public rowIdentityName = '_rowId'; // default primary key property name for all entities;
  public rowIdentityType: 'uuid' | 'uint64' = 'uuid'; // default primary key type for all entities

  // Naming conventions for different levels
  public entityNamingConvention: NamingConvention = 'kebab-case';
  public propertyNamingConvention: NamingConvention = 'kebab-case';
  public relationNamingConvention: NamingConvention = 'kebab-case';

  public propertyTypes: Map<PropertyTypeName, PropertyTypeDefinition> =
    new Map();
  public entities: Map<EntityName, EntityDefinition> = new Map();

  public connectionString = ''; // connection string for the target database (used by transformation tool);
  public historyConnectionString = ''; // connection string for the target database (used by transformation tool);
}

/**
 * Defines a type of property that can be used in entities.
 *
 * Example property types: string, markdown, email, url, number, date, boolean, json, xml, blob, etc.
 */
export class PropertyTypeDefinition<
  TValue extends PropertyValue = PropertyValue
> {
  public name: PropertyTypeName = '' as PropertyTypeName;
  public description = '';
  public accessorClass = ''; // fully qualified class name implementing IPropertyAccessor<TValue>;
  public accessorClassArguments: { [key: string]: string | number } = {}; // arguments to pass to accessor class constructor
  public accessor?: IPropertyAccessor<TValue>; // optional runtime accessor instance;
}

export abstract class PropertyValidator {
  public name = '';
  public parameters: { [key: string]: string | number } = {};
}

/**
 * Defines a property of an entity.
 */
export class PropertyDefinition {
  public displayName = ''; // Human-readable name (e.g., "First Name")
  public name: PropertyName = '' as PropertyName; // Normalized name for database (e.g., "firstName")
  public labelText = ''; // UI label (defaults to displayName if not set)
  public helpText = '';
  public description = '';
  public type: PropertyTypeName = '' as PropertyTypeName; // references DesignDocument.propertyTypes key;
  public isNullable = false;
  public isUnique = false; // determine if this property has a unique constraint;
  public validators: PropertyValidator[] = []; // optional list of validators for this property;
  public enumValues?: string[]; // optional enum values for enumerable property types
  /**
   * Optional key/value arguments for the property accessor class, overriding the type-level defaults.
   */
  public accessorClassArguments?: { [key: string]: string | number };
}

/**
 * Defines a relation between two entities.
 */
export class RelationDefinition {
  public displayName = ''; // Human-readable name (e.g., "Assigned Tasks")
  public name = ''; // Normalized name for code (e.g., "assignedTasks")
  public description = '';
  public targetEntity: EntityName = '' as EntityName; // references DesignDocument.entities key;
  public relationType:
    | 'one-to-one'
    | 'one-to-many'
    | 'many-to-one'
    | 'many-to-many' = 'one-to-one';
  public onDelete: 'cascade' | 'set-null' | 'restrict' = 'restrict'; // behavior on delete of target entity
  public onUpdate: 'cascade' | 'restrict' = 'restrict'; // behavior on update of target entity primary key
  public isRequired = false; // whether the relation is required (non-nullable foreign key)
  public foreignKeyProperties: PropertyName[] = []; // list of property names in this entity that form the foreign key;
  public reverseRelationName?: string = ''; // name of the relation in the target entity that points back to this entity;
  public reverseRelationDisplayName?: string = ''; // optional display name for reverse relation (unused)
}

/**
 * Defines an entity in the design document.
 */
export class EntityDefinition {
  public displayName = ''; // Human-readable name (e.g., "User Account")
  public name: EntityName = '' as EntityName; // Normalized name for database (e.g., "UserAccount")
  public description = '';
  public properties: PropertyDefinition[] = [];
  public relations: RelationDefinition[] = [];
  public isRootEntity = false; // whether this entity is a root entity in the design;
  public isSystemEntity = false; // whether this entity is a system entity used for internal purposes;
  public audit = false; // whether to include audit properties like createdAt, updatedAt, etc.
  public history = false; // whether to include history tracking for changes to this entity;
  public softDelete = false; // whether to include a soft delete property like isDeleted;
  public accessControl = false; // whether to include access control properties like ownerId, permissions, etc.
  public toStringFormat?: string = ''; // optional format string for representing the entity as a string;
  public indices: EntityIndexDefinition[] = [];
  /**
   * Optional base entity for inheritance. If set, this entity extends the base entity.
   * Should be the name of another entity in the design, or undefined/null for no base.
   */
  public baseEntity?: EntityName;
  /**
   * Whether this entity is abstract (cannot be instantiated directly).
   * Mutually exclusive with embedded.
   */
  public abstract = false;
  /**
   * Whether this entity is embedded (not a standalone table).
   * Mutually exclusive with abstract.
   */
  public embedded = false;
}

/**
 * Runtime/DTO representation of a channel or workspace where access control is scoped.
 * Stored in database as Channel entity with soft delete support.
 */
export class Channel {
  public _rowId = '';
  public name = '';
  public description = '';
  public channelType = '';
  public parentChannelId?: string;
}

/**
 * Simple ACL entry granting specific permissions to a group for a record.
 * Each member has a personal group (auto-created) for individual permissions.
 * Backend checks: user can read record if ANY ACL entry matches any of user's groups with 'read' permission.
 * Security check: WHERE groupId IN (user's group IDs) - single simple query.
 * Stored in database as AccessControl entity.
 */
export class AccessControl {
  public _rowId = '';
  public entityName = ''; // which entity type this ACL applies to
  public recordId = ''; // which specific record
  public channelId?: string; // optional: scope to a channel
  public groupId = ''; // group ID (includes personal member groups)
  public permission: 'read' | 'write' | 'delete' | 'admin' = 'read';
  public grantedAt: Date = new Date();
  public grantedBy = '';
}

/**
 * Builder class for constructing DesignDocument instances with a fluent API.
 *
 * @example
 * ```typescript
 * const builder = new DesignDocumentBuilder("My Design", "A sample design");
 * builder
 *   .addPropertyType("string", "Text string", "StringAccessor", "string")
 *   .addEntity("User", { description: "User entity", audit: true })
 *   .addProperty("User", "name", { type: "string", isNullable: false });
 * const doc = builder.build();
 * ```
 */
export class DesignDocumentBuilder {
  private doc: DesignDocument;

  /**
   * Creates a new DesignDocumentBuilder.
   * @param name - The name of the design document
   * @param description - A description of the design document
   */
  public constructor(
    name = 'Design',
    description = 'Database Design Document'
  ) {
    this.doc = new DesignDocument();
    this.doc.name = name;
    this.doc.description = description;
  }

  /**
   * Sets the version of the design document.
   * @param version - The version string (e.g., "1.0.0")
   * @returns The builder instance for method chaining
   */
  public setVersion(version: string): this {
    this.doc.version = version;
    return this;
  }

  /**
   * Sets the default primary key property name for all entities.
   * @param name - The property name to use as the primary key (default: "_rowId")
   * @returns The builder instance for method chaining
   */
  public setRowIdentityName(name: string): this {
    this.doc.rowIdentityName = name;
    return this;
  }

  /**
   * Gets the default primary key type for entities in this design.
   */
  public getRowIdentityType(): DesignDocument['rowIdentityType'] {
    return this.doc.rowIdentityType;
  }

  /**
   * Sets the naming convention for entities.
   * @param convention - The naming convention to use ('kebab-case')
   * @returns The builder instance for method chaining
   */
  public setEntityNamingConvention(convention: NamingConvention): this {
    this.doc.entityNamingConvention = convention;
    return this;
  }

  /**
   * Sets the naming convention for properties.
   * @param convention - The naming convention to use ('kebab-case')
   * @returns The builder instance for method chaining
   */
  public setPropertyNamingConvention(convention: NamingConvention): this {
    this.doc.propertyNamingConvention = convention;
    return this;
  }

  /**
   * Sets the naming convention for relations.
   * @param convention - The naming convention to use ('kebab-case')
   * @returns The builder instance for method chaining
   */
  public setRelationNamingConvention(convention: NamingConvention): this {
    this.doc.relationNamingConvention = convention;
    return this;
  }

  /**
   * Adds a new property type definition to the design document.
   * @param name - The name of the property type (e.g., "string", "email", "datetime")
   * @param description - A description of what this property type represents
   * @param accessorClass - The fully qualified class name implementing IPropertyAccessor
   * @returns The builder instance for method chaining
   */
  public addPropertyType(
    name: string,
    description: string,
    accessorClass: string,
    accessorClassArguments: { [key: string]: string | number } = {}
  ): this {
    const typeName = asPropertyTypeName(name);
    this.doc.propertyTypes.set(typeName, {
      name: typeName,
      description,
      accessorClass,
      accessorClassArguments,
    } as PropertyTypeDefinition);
    return this;
  }

  /**
   * Adds a new entity definition to the design document.
   * @param displayName - The human-readable name (e.g., "User Account")
   * @param config - Optional configuration for the entity
   * @param config.name - Override the auto-generated normalized name
   * @param config.description - Description of what this entity represents
   * @param config.isRootEntity - Whether this is a root entity in the design
   * @param config.isSystemEntity - Whether this is a system entity for internal use
   * @param config.audit - Whether to include audit properties (createdAt, updatedAt, etc.)
   * @param config.history - Whether to track change history for this entity
   * @param config.softDelete - Whether to use soft delete (isDeleted flag)
   * @param config.accessControl - Whether to include access control properties
   * @param config.toStringFormat - Format string for displaying the entity (e.g., "{firstName} {lastName}")
   * @returns The builder instance for method chaining
   */
  public addEntity(
    displayName: string,
    config?: {
      name?: string;
      description?: string;
      isRootEntity?: boolean;
      isSystemEntity?: boolean;
      audit?: boolean;
      history?: boolean;
      softDelete?: boolean;
      accessControl?: boolean;
      toStringFormat?: string;
      baseEntity?: EntityName;
      abstract?: boolean;
      embedded?: boolean;
    }
  ): this {
    const normalizedName =
      config?.name ||
      normalizeName(displayName, this.doc.entityNamingConvention);
    const entityName = asEntityName(normalizedName);
    const entity = new EntityDefinition();
    entity.displayName = displayName;
    entity.name = entityName;
    entity.description = config?.description || '';
    entity.isRootEntity = config?.isRootEntity || false;
    entity.isSystemEntity = config?.isSystemEntity || false;
    entity.audit = config?.audit || false;
    entity.history = config?.history || false;
    entity.softDelete = config?.softDelete || false;
    entity.accessControl = config?.accessControl || false;
    entity.toStringFormat = config?.toStringFormat || '';
    entity.baseEntity = config?.baseEntity;
    // Enforce mutual exclusivity: if abstract is true, embedded must be false and vice versa
    entity.abstract = !!config?.abstract;
    entity.embedded = !!config?.embedded;
    if (entity.abstract) entity.embedded = false;
    if (entity.embedded) entity.abstract = false;
    this.doc.entities.set(entityName, entity);
    return this;
  }

  /**
   * Adds a property to an existing entity.
   * @param entityName - The normalized name of the entity to add the property to
   * @param displayName - The human-readable property name (e.g., "First Name")
   * @param config - Property configuration
   * @param config.name - Override the auto-generated normalized name
   * @param config.type - The property type name (must exist in propertyTypes)
   * @param config.labelText - Display label for the property (defaults to displayName)
   * @param config.helpText - Help text shown to users
   * @param config.description - Technical description of the property
   * @param config.isNullable - Whether the property can be null
   * @param config.isUnique - Whether the property has a unique constraint
   * @returns The builder instance for method chaining
   * @throws Error if the entity doesn't exist
   */
  public addProperty(
    entityName: string,
    displayName: string,
    config: {
      name?: string;
      labelText?: string;
      helpText?: string;
      description?: string;
      type: string;
      isNullable?: boolean;
      isUnique?: boolean;
    }
  ): this {
    const entity = this.doc.entities.get(asEntityName(entityName));
    if (!entity) {
      throw new Error(`Entity ${entityName} not found`);
    }

    const normalizedName =
      config?.name ||
      normalizeName(displayName, this.doc.propertyNamingConvention);

    entity.properties.push({
      displayName: displayName,
      name: asPropertyName(normalizedName),
      labelText: config.labelText || displayName,
      helpText: config.helpText || '',
      description: config.description || '',
      type: asPropertyTypeName(config.type),
      isNullable: config.isNullable || false,
      isUnique: config.isUnique || false,
      validators: [],
    } as PropertyDefinition);
    return this;
  }

  /**
   * Adds a relation from one entity to another.
   * @param entityName - The normalized name of the source entity
   * @param displayName - The human-readable relation name (e.g., "Assigned Tasks")
   * @param config - Relation configuration
   * @param config.name - Override the auto-generated normalized name
   * @param config.targetEntity - The name of the target entity
   * @param config.relationType - The cardinality of the relation
   * @param config.foreignKeyProperties - Array of property names forming the foreign key
   * @param config.description - Description of the relation
   * @param config.reverseRelationName - Normalized name of the reverse relation in the target entity
   * @param config.reverseRelationDisplayName - Display name for the reverse relation
   * @returns The builder instance for method chaining
   * @throws Error if the entity doesn't exist
   */
  public addRelation(
    entityName: string,
    displayName: string,
    config: {
      name?: string;
      description?: string;
      targetEntity: string;
      relationType:
        | 'one-to-one'
        | 'one-to-many'
        | 'many-to-one'
        | 'many-to-many';
      foreignKeyProperties?: string[];
      reverseRelationName?: string;
      reverseRelationDisplayName?: string;
      onDelete?: RelationDefinition['onDelete'];
      onUpdate?: RelationDefinition['onUpdate'];
    }
  ): this {
    const entity = this.doc.entities.get(asEntityName(entityName));
    if (!entity) {
      throw new Error(`Entity ${entityName} not found`);
    }

    const normalizedName =
      config?.name ||
      normalizeName(displayName, this.doc.relationNamingConvention);

    entity.relations.push({
      displayName: displayName,
      name: normalizedName,
      description: config.description || '',
      targetEntity: asEntityName(config.targetEntity),
      relationType: config.relationType,
      foreignKeyProperties: (config.foreignKeyProperties || []).map((p) =>
        asPropertyName(p)
      ),
      reverseRelationName: config.reverseRelationName || '',
      reverseRelationDisplayName: config.reverseRelationDisplayName || '',
      onDelete: config.onDelete ?? 'restrict',
      onUpdate: config.onUpdate ?? 'restrict',
    } as RelationDefinition);
    return this;
  }

  /**
   * Builds and returns the completed DesignDocument.
   * @returns The constructed DesignDocument instance
   */
  public build(): DesignDocument {
    return this.doc;
  }
}

// Factory function to create an initial design document with member/group entities
export function createInitialDesignDocument(): DesignDocument {
  const builder = new DesignDocumentBuilder(
    'Platform Design',
    'Initial design with member and group entities for Keycloak-validated membership'
  );

  // Define common property types
  builder
    // Text types
    .addPropertyType('string', 'Text string', 'StringAccessor', {
      ['maxLength']: 255,
    })
    .addPropertyType('text', 'Long text', 'TextAccessor')
    .addPropertyType(
      'textWithMarkup',
      'Rich text with markup',
      'TextWithMarkupAccessor'
    )

    // Date and time types
    .addPropertyType('date', 'Date only', 'DateAccessor')
    .addPropertyType('time', 'Time only', 'TimeAccessor')
    .addPropertyType('datetime', 'Date and time', 'DateTimeAccessor')
    .addPropertyType('timestamp', 'Timestamp', 'TimestampAccessor')

    // Decimal type
    .addPropertyType(
      'decimal',
      'Number with fixed precision',
      'NumberAccessor',
      {
        ['scale']: '18',
        ['precision']: '2',
      }
    )
    // Numeric type (uses accessorClassArguments to specify byte/int/long/decimal/etc.)
    .addPropertyType('integer', 'Integer number', 'NumberAccessor', {
      ['bits']: 64,
    })

    // Boolean
    .addPropertyType('boolean', 'True or false value', 'BooleanAccessor')

    // Specialized text types
    .addPropertyType('email', 'Email address with validation', 'EmailAccessor')
    .addPropertyType('url', 'URL/web address', 'UrlAccessor')
    .addPropertyType('ipAddress', 'IP address', 'IPAddressAccessor')

    // File and binary
    .addPropertyType('file', 'File reference', 'FileAccessor')
    .addPropertyType('uuid', 'UUID', 'UUIDAccessor')
    .addPropertyType(
      ROW_IDENTITY_PROPERTY_TYPE,
      'Row identity placeholder that resolves to the configured row identity type',
      'UUIDAccessor'
    )

    // JSON
    .addPropertyType('json', 'JSON object', 'JSONAccessor');

  // Create Member entity
  builder.addEntity('Member', {
    name: 'Member', // Explicitly set to maintain existing name
    description: 'Platform member validated against Keycloak',
    isSystemEntity: true,
    audit: true,
    history: true,
    softDelete: true,
    toStringFormat: '{firstName} {lastName} ({email})',
  });

  builder
    .addProperty('Member', 'Keycloak ID', {
      name: 'keycloakId',
      helpText: 'Unique identifier from Keycloak',
      description: 'The unique identifier from Keycloak for this member',
      type: 'string',
      isNullable: false,
      isUnique: true,
    })
    .addProperty('Member', 'Username', {
      name: 'username',
      helpText: "Member's username",
      description: 'Username for the member',
      type: 'string',
      isNullable: false,
      isUnique: true,
    })
    .addProperty('Member', 'Email', {
      name: 'email',
      helpText: "Member's email address",
      description: 'Email address for the member',
      type: 'email',
      isNullable: false,
      isUnique: true,
    })
    .addProperty('Member', 'First Name', {
      name: 'firstName',
      helpText: "Member's first name",
      description: 'First name of the member',
      type: 'string',
      isNullable: true,
    })
    .addProperty('Member', 'Last Name', {
      name: 'lastName',
      helpText: "Member's last name",
      description: 'Last name of the member',
      type: 'string',
      isNullable: true,
    })
    .addProperty('Member', 'Active', {
      name: 'isActive',
      helpText: 'Whether the member account is active',
      description: 'Indicates if the member can access the platform',
      type: 'boolean',
      isNullable: false,
    })
    .addProperty('Member', 'Last Login', {
      name: 'lastLoginAt',
      helpText: 'When the member last logged in',
      description: "Timestamp of the member's last login",
      type: 'datetime',
      isNullable: true,
    });

  // Create Group entity
  builder.addEntity('Group', {
    name: 'Group',
    description: 'Group of members for organizing access control',
    isSystemEntity: true,
    audit: true,
    history: true,
    softDelete: true,
    toStringFormat: '{name}',
  });

  builder
    .addProperty('Group', 'Group Name', {
      name: 'name',
      helpText: 'Name of the group',
      description: 'Display name for the group',
      type: 'string',
      isNullable: false,
      isUnique: true,
    })
    .addProperty('Group', 'Description', {
      name: 'description',
      helpText: "Description of the group's purpose",
      description: 'Detailed description of the group',
      type: 'string',
      isNullable: true,
    })
    .addProperty('Group', 'Keycloak Group ID', {
      name: 'keycloakGroupId',
      helpText: 'Corresponding group ID in Keycloak',
      description: 'Optional mapping to a Keycloak group',
      type: 'string',
      isNullable: true,
      isUnique: true,
    });

  // Add many-to-many relation from Group to Member (will generate group_has_members join table)
  builder.addRelation('Group', 'Members', {
    name: 'members',
    description: 'Members belonging to this group',
    targetEntity: 'Member',
    relationType: 'many-to-many',
    reverseRelationName: 'groups',
    reverseRelationDisplayName: '',
  });

  // Create Channel entity
  builder.addEntity('Channel', {
    name: 'Channel',
    description:
      'Defines a channel or workspace where access control is scoped',
    isSystemEntity: true,
    audit: true,
    softDelete: true,
    toStringFormat: '{name}',
  });

  builder
    .addProperty('Channel', 'Channel Name', {
      name: 'name',
      helpText: 'Name of the channel',
      description: 'Display name for the channel',
      type: 'string',
      isNullable: false,
    })
    .addProperty('Channel', 'Description', {
      name: 'description',
      helpText: 'Description of the channel',
      description: 'What this channel represents',
      type: 'string',
      isNullable: true,
    })
    .addProperty('Channel', 'Channel Type', {
      name: 'channelType',
      helpText: 'Type of channel',
      description: "e.g., 'workspace', 'project', 'channel', 'team'",
      type: 'string',
      isNullable: false,
    })
    .addProperty('Channel', 'Parent Channel ID', {
      name: 'parentChannelId',
      helpText: 'Parent channel for hierarchical structures',
      description: 'Optional reference to parent channel',
      type: 'string',
      isNullable: true,
    });

  // Create AccessControl entity
  builder.addEntity('AccessControl', {
    name: 'AccessControl',
    description:
      'Access control list for granting permissions to groups on specific records',
    isSystemEntity: true,
    audit: true,
    toStringFormat: '{entityName}:{recordId} -> {groupId} ({permission})',
  });

  builder
    .addProperty('AccessControl', 'Entity Name', {
      name: 'entityName',
      helpText: 'The entity type this ACL applies to',
      description: 'Name of the entity type (e.g., "Post", "Document")',
      type: 'string',
      isNullable: false,
    })
    .addProperty('AccessControl', 'Record ID', {
      name: 'recordId',
      helpText: 'The specific record this ACL applies to',
      description: 'ID of the specific record being protected',
      type: ROW_IDENTITY_PROPERTY_TYPE,
      isNullable: false,
    })
    .addProperty('AccessControl', 'Permission', {
      name: 'permission',
      helpText: 'The type of permission granted',
      description: 'One of: read, write, delete, admin',
      type: 'string',
      isNullable: false,
    })
    .addProperty('AccessControl', 'Granted At', {
      name: 'grantedAt',
      helpText: 'When this permission was granted',
      description: 'Timestamp of permission grant',
      type: 'datetime',
      isNullable: false,
    })
    .addProperty('AccessControl', 'Granted By', {
      name: 'grantedBy',
      helpText: 'Who granted this permission',
      description: 'Member ID who granted the permission',
      type: 'string',
      isNullable: false,
    })
    .addRelation('AccessControl', 'Group', {
      name: 'group',
      description: 'The group receiving the permission',
      targetEntity: 'Group',
      relationType: 'many-to-one',
      foreignKeyProperties: ['groupId'],
      reverseRelationName: 'AccessControls',
      reverseRelationDisplayName: '',
    })
    .addRelation('AccessControl', 'Channel', {
      name: 'channel',
      description: 'Optional channel scope',
      targetEntity: 'Channel',
      relationType: 'many-to-one',
      foreignKeyProperties: ['channelId'],
      reverseRelationName: 'AccessControls',
      reverseRelationDisplayName: '',
    });

  return builder.build();
}
