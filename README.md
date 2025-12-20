# Platform Design Application

A comprehensive platform for designing database entities, properties, and relations with transformation tools to generate working database schemas for multiple database engines.

## Overview

This Nx monorepo contains a complete platform designer system that allows domain experts to design data models without needing deep database expertise. The platform includes:

- **Designer Frontend** - Angular application for creating and managing design documents
- **Backoffice Frontend** - Angular application for CRUD operations on designed entities
- **Main Backend** - NestJS backend that handles database operations with Keycloak authentication
- **Designer Backend** - NestJS backend for design document management
- **Backoffice Backend** - NestJS backend for backoffice application
- **Transform Tool** - CLI tool for transforming design documents to database schemas
- **Shared Libraries**:
  - `common` - Shared business logic, models, and transformation utilities
  - `ui-kit` - Angular Material component library
  - `ui-blocks` - Reusable Angular UI components with Storybook

## Architecture

### Design Document
The core of the system is a JSON/YAML design document that describes:
- **Entities** - Database tables with properties and relations
- **Property Types** - String, email, datetime, boolean, number, JSON, etc.
- **Relations** - One-to-one, one-to-many, many-to-one, many-to-many
- **Features** - Audit trails, history tracking, soft delete, access control

### Key Features
- Database-agnostic design documents
- Multi-database support (PostgreSQL, MySQL, SQLite, MS SQL)
- Automatic schema generation
- Built-in access control with Keycloak
- Audit trails and history tracking
- Soft delete functionality
- Property validation and accessor pattern

## Project Structure

```
apps/
├── designer/                 # Designer Angular frontend
├── backoffice/              # Backoffice Angular frontend
├── designer-backend/        # Designer NestJS backend
├── main-backend/            # Main data NestJS backend
├── backoffice-backend/      # Backoffice NestJS backend
└── transform-tool/          # CLI transformation tool

libs/
├── common/                  # Shared TypeScript library
│   ├── design-document.ts   # Core design document model
│   ├── property-accessors.ts # Property accessor implementations
│   └── transform-utils.ts   # Schema transformation utilities
├── ui-kit/                  # Angular Material components
└── ui-blocks/               # UI component blocks with Storybook
```

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL, MySQL, or SQLite (for runtime)

### Installation

```bash
npm install --legacy-peer-deps
```

### Build All Projects

```bash
npx nx run-many --target=build --all
```

### Run Tests

```bash
npx nx run-many --target=test --all
```

### Development Servers

```bash
# Designer frontend
npx nx serve designer

# Backoffice frontend
npx nx serve backoffice

# Designer backend
npx nx serve designer-backend

# Main backend
npx nx serve main-backend

# Backoffice backend
npx nx serve backoffice-backend
```

## Transform Tool Usage

The command-line tool transforms design documents into database schemas:

### Generate Schema
```bash
npx nx run transform-tool schema design.json --engine postgresql --output schema.sql
```

### Generate Migration
```bash
npx nx run transform-tool migrate old-design.json new-design.json --engine postgresql --output migration.sql
```

### Validate Design Document
```bash
npx nx run transform-tool validate design.json
```

Supported database engines:
- `postgresql` - PostgreSQL
- `mysql` - MySQL
- `sqlite` - SQLite
- `mssql` - Microsoft SQL Server

## Libraries

### @platform/common
Core shared library with:
- Design document model and builder
- Property accessor implementations
- Schema transformation utilities
- Database-agnostic type mappings

### @platform/ui-kit
Angular Material component wrapper providing:
- Material Design components
- Consistent theming
- Form controls

### @platform/ui-blocks
Reusable UI component blocks with:
- Button, form, and layout components
- Storybook documentation
- Unit tests

## Testing

Each library and application includes comprehensive unit tests:

```bash
# Test specific project
npx nx test common
npx nx test designer
npx nx test transform-tool

# Test all projects
npx nx run-many --target=test --all
```

## Storybook

View UI components in Storybook:

```bash
npx nx storybook ui-blocks
```

## Development Workflow

1. Create or modify entities in the designer frontend
2. Export design document as JSON
3. Use transform tool to generate database schema
4. Apply schema to target database
5. Use backoffice application for CRUD operations

## Access Control

The platform implements a sophisticated access control system:
- Member management with Keycloak validation
- Group-based permissions
- Role assignments at channel and record level
- Hierarchical channel structure with permission inheritance

## Technologies

- **Frontend**: Angular 20, Angular Material, TypeScript
- **Backend**: NestJS, TypeScript
- **Authentication**: Keycloak
- **Databases**: PostgreSQL, MySQL, SQLite, MS SQL
- **Testing**: Jest, Vitest, Playwright
- **Build**: Nx, esbuild, Vite
- **Documentation**: Storybook

## Nx Workspace

This is an Nx monorepo. Use Nx commands to build, test, and serve applications:

```bash
# Show project graph
npx nx graph

# List all projects
npx nx list

# Run any target for a project
npx nx <target> <project>
```

## License

All rights reserved.
