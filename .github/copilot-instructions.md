# Platform Design Application - Copilot Instructions

## Project Overview

This is an Nx monorepo containing a platform designer system for creating database-agnostic design documents and transforming them into working database schemas.

## Project Structure

### Applications

- **designer** - Angular frontend for design document creation
- **backoffice** - Angular frontend for CRUD operations
- **designer-backend** - NestJS backend for design management
- **main-backend** - NestJS backend for database operations with Keycloak auth
- **backoffice-backend** - NestJS backend for backoffice application
- **transform-tool** - CLI tool for schema transformation

### Libraries

- **common** - Shared TypeScript library with design document models and transformation utilities
- **ui-kit** - Angular Material component library
- **ui-blocks** - Reusable Angular UI components with Storybook

## Development Guidelines

### Building and Testing

```bash
# Build all projects
npx nx run-many --target=build --all

# Test all projects
npx nx run-many --target=test --all

# Serve a specific app
npx nx serve <app-name>
```

### Technology Stack

- **Frontend**: Angular 20 with Angular Material
- **Backend**: NestJS with TypeScript
- **Authentication**: Keycloak integration
- **Databases**: PostgreSQL, MySQL, SQLite, MS SQL support
- **Testing**: Jest, Vitest, Playwright
- **Build**: Nx with esbuild and Vite

### Code Organization

- All shared business logic goes in the `common` library
- Use `@platform/common` to import shared code
- Follow Angular and NestJS best practices
- Write unit tests for all new code
- Use property accessors pattern for database field handling

### Installation

Always use `--legacy-peer-deps` flag when installing packages due to Angular Material version compatibility:

```bash
npm install --legacy-peer-deps
```

## Key Concepts

### Design Document

The core model that describes entities, properties, and relations in a database-agnostic way.

### Property Accessors

Each property type has an accessor class that handles reading, writing, and validating values.

### Schema Transformation

The transform tool converts design documents into SQL schemas for specific database engines.

### Access Control

Built-in support for member management, groups, roles, and permissions with Keycloak integration.

## Additional Resources

- Review `AGENTS.md` for coding style and behavior guidelines
- Refer to the `architecture/goal.md` for project goals and philosophy
- Check `architecture/decisions.md` for architectural decisions and rationales
