#!/usr/bin/env node

import { program } from 'commander';
import { readFileSync, writeFileSync } from 'fs';
import {
  DesignDocument,
  SchemaTransformer,
  DatabaseEngine,
} from '@platform/common';

/**
 * Command-line transformation tool for converting design documents to database schemas
 */

program
  .name('transform-tool')
  .description(
    'Transform design documents into database schemas and other artifacts'
  )
  .version('1.0.0');

program
  .command('schema')
  .description('Generate database schema from design document')
  .argument('<input>', 'Path to design document JSON file')
  .option(
    '-e, --engine <engine>',
    'Database engine (postgresql, mysql, sqlite, mssql)',
    'postgresql'
  )
  .option('-o, --output <file>', 'Output file for generated schema')
  .action((input: string, options: { engine: string; output?: string }) => {
    try {
      // Read design document
      const content = readFileSync(input, 'utf-8');
      const doc = JSON.parse(content) as DesignDocument;

      // Transform to SQL schema
      const transformer = new SchemaTransformer(
        options.engine as DatabaseEngine
      );
      const schema = transformer.generateSchema(doc);

      // Output result
      if (options.output) {
        writeFileSync(options.output, schema);
        console.log(`Schema written to ${options.output}`);
      } else {
        console.log(schema);
      }
    } catch (error) {
      console.error('Error generating schema:', error);
      process.exit(1);
    }
  });

program
  .command('migrate')
  .description('Generate migration script from two design documents')
  .argument('<old>', 'Path to old design document JSON file')
  .argument('<new>', 'Path to new design document JSON file')
  .option(
    '-e, --engine <engine>',
    'Database engine (postgresql, mysql, sqlite, mssql)',
    'postgresql'
  )
  .option('-o, --output <file>', 'Output file for generated migration')
  .action(
    (
      oldPath: string,
      newPath: string,
      options: { engine: string; output?: string }
    ) => {
      try {
        const oldDoc = JSON.parse(
          readFileSync(oldPath, 'utf-8')
        ) as DesignDocument;
        const newDoc = JSON.parse(
          readFileSync(newPath, 'utf-8')
        ) as DesignDocument;

        const transformer = new SchemaTransformer(
          options.engine as DatabaseEngine
        );
        const migration = transformer.generateMigration(oldDoc, newDoc);

        if (options.output) {
          writeFileSync(options.output, migration);
          console.log(`Migration written to ${options.output}`);
        } else {
          console.log(migration);
        }
      } catch (error) {
        console.error('Error generating migration:', error);
        process.exit(1);
      }
    }
  );

program
  .command('validate')
  .description('Validate a design document')
  .argument('<input>', 'Path to design document JSON file')
  .action((input: string) => {
    try {
      const content = readFileSync(input, 'utf-8');
      const doc = JSON.parse(content) as DesignDocument;

      // Basic validation
      if (!doc.name || !doc.entities) {
        throw new Error('Invalid design document structure');
      }

      console.log('✓ Design document is valid');
      console.log(`  Name: ${doc.name}`);
      console.log(`  Entities: ${doc.entities.size}`);
      console.log(`  Property Types: ${doc.propertyTypes.size}`);
    } catch (error) {
      console.error('Error validating document:', error);
      process.exit(1);
    }
  });

program.parse();
