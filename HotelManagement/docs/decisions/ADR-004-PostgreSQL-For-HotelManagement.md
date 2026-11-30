# ADR-004: PostgreSQL for HotelManagement

## Status

Accepted

## Date

2026-11-27

## Context

The HotelManagement solution initially used SQLite for EF Core persistence and Aspire orchestration. The hotel application needs a relational database that is suitable for booking, guest, room, and payment data, and the project owner selected PostgreSQL. The developer wants to run the API directly against a PostgreSQL Server installed on localhost rather than launching a development database through Aspire.

## Decision

Use PostgreSQL as the only database provider. Run the Web API directly and connect it to the developer's local PostgreSQL Server using a connection string stored in Web project User Secrets. Retain Aspire's PostgreSQL hosting integration only for functional tests. Do not include an AppHost project for local development.

## Rationale

PostgreSQL provides a production-capable relational database. Using the same provider for local development and functional tests avoids provider-specific differences between test and application behavior. Direct local execution also avoids requiring Aspire or containers during the normal development loop.

## Consequences

- Local development and functional tests require Docker, Podman, or another compatible container runtime.
- Local development requires PostgreSQL Server running on localhost.
- Development passwords are machine-local User Secrets; production credentials must be supplied by the deployment environment's secret manager.
- The database must be created before starting the API; the development initializer creates the schema and seed data inside it.
- Functional tests still require a compatible container runtime because their separate TestAppHost provisions PostgreSQL through Aspire.
