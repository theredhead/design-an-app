<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- You have access to the Nx MCP server and its tools, use them to help the user
- When answering questions about the repository, use the `nx_workspace` tool first to gain an understanding of the workspace architecture where applicable.
- When working in individual projects, use the `nx_project_details` mcp tool to analyze and understand the specific project structure and dependencies
- For questions around nx configuration, best practices or if you're unsure, use the `nx_docs` tool to get relevant, up-to-date docs. Always use this instead of assuming things about nx configuration
- If the user needs help with an Nx configuration or project graph error, use the `nx_workspace` tool to get any errors

<!-- nx configuration end-->

# General style guidelines

- Whenever control flow is needed in a template, always use @for, @if, @else, etc. in favor of the deprecated ngFor, ngIf etc.
- When defineing template inputs and outputs, always use signals
- avoid the implicit or explicit use of 'any' wherever possible
- always include accessibility modifiers (public, private, protected) in method declarations

# General behavior guidelines

- whenever anything is unclear, don't change anything but ask for clarification instead
- don't claim to have fixed all issues before verifying by building the project
- don't stop fixing problems until there are no problems left or another rule from this file requires stopping.
- do not break features.
- describe new features in new tests
- double check if where in a file you're editing is correct
- use standalone components as much as possible
- put angular components in their own directory
- use angular team naming conventions and do not name events after existing DOM events
- avoid classes with more than 500 lines of code by breaking them up into smaller pieces when possible
- shorter methods are better
