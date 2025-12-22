# Goal

The end goal of this workspace is to provide a relatively easy way for a domain expert in any particular field to scaffold a usable platform of scalable apps and data to build out on.

# Philosophy

- Make it easy to do complicated things by choosing the correct level of abstraction to expose.
- Do not compromise on security
- Ease of use is key, provide clear explanations for features where a user would benefit from it
- Adhere to common patterns to make interfaces feel instantly familiar

# The path

(This workspace will provide all the tooling needid in the following)

- A domain expert designs a set of entities with relations (using the designer web-app), creating a platform design document (PDD)
- A transformation tool is used to scaffold various things using the platform design document as input:
  - a database script
  - a restful API backend to talk to that database
  - a library of angular components to view/edit/create each of the entities from the platform design document
  - a backoffice frontend that connects to the database through that restful API

# Interesting Features

- all apps (except for the initial designer) will be locked behind a keycloak based SSO login and secured.
- we will provide a limited number of "system" entities to enable these features for scaffolded platforms:
  - secured behind keycloak
  - full audit history tracking
  - group/role based access control (grantable/revokable) enforced in restful API
  - column level data encryption
  - translation option for all text based user input s standard

# Roadmap

- Get the designer working enough so it can be used to design an intricate PDD with all initial bells and whistles as described by the @common/src/lib/design-document.ts file
- Get a transform tool (integrated in the designer on a seperate tab) to transform the document to a sql script that works for mariadb
- Add a sqlserver transformation
- Proof of concept (januari 2026)
- to be expanded...
