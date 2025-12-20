# Build everything

npx nx run-many --target=build --all

# Run all tests

npx nx run-many --target=test --all

# View Storybook

npx nx storybook ui-blocks

# Serve the designer app

npx nx serve designer

# Serve the backoffice app

npx nx serve backoffice

# Run any backend

npx nx serve main-backend

# View component library

npx nx storybook ui-blocks

# Build everything

npx nx run-many --target=build --all
