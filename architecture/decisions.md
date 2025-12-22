# Architectural Decisions

Each ADR captures:

- Question
- Options considered
- Decision
- Motivation (and any elaboration)

## ADR 001: Technology stack

- **Question:** What technologies will we use for toolchain, frontends, and backends?
- **Options:** Various frameworks and languages
- **Decision:** Angular and NestJS, aiming to stay database agnostic; command line tools will also use TypeScript
- **Motivation:** Shared TypeScript across frontends and backends reduces rework and bugs while leveraging a large, mature community

## ADR 002: Supported databases

- **Question:** Which databases will we support?
- **Options:** MySQL, MariaDB, SQL Server, Oracle, SQLite, Postgres
- **Decision:** Support all if possible; start with MariaDB and SQL Server
- **Motivation:** Broad compatibility without overreach; initial engines align with current expertise

## ADR 003: Localization storage

- **Question:** How will we support localization?
- **Options:** Separate tables, files, additional columns, etc.
- **Decision:** Generate a hidden table linking an entity row to its translations; columns: entityName, rowId, columnName, languageCode, translation
- **Motivation:** Single table with proper indexes simplifies replacement, gap detection, and optional use in a separate database

## ADR 004: Access control model

- **Question:** How will we support access control?
- **Options:** UGO+RWX per record, full ACL per entity or per database
- **Decision:** Full ACL per table
- **Motivation:** Keeps joins simple and fast
- **Elaboration:** Introduce an <entityName>\_ACL table storing rowIds, groupIds, and R/W/X bits

## ADR 005: Getting material design components imported

- **Question:** Where will we get material design
- **Options:** wrap all in one module, just import what is needed
- **Decision:** just import what is needed
- **Motivation:** tried keeping a single source of truth by reexporting the material components etc. from ui-kit, but that causes so many build issues with deep links into node modules that don't work because the angular compiler generates relative paths from the wrong base... it becomes hell to fix. this may be adressed at some later point.

## ADR 006: Language and library features

- **Question** What language features should we prefer over others?
- **Options** \*ngFor, @Input(), @Output(), signals, etc.
- **Decision** always prefer signals and modern control flow
