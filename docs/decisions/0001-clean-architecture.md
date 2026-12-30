# 1. Clean Architecture, checked by a test

## Context

The booking rules are the valuable part of this app. They should be easy to test, and they should survive a change of database or framework.

## Decision

Dependencies point inwards only: adapters depend on use cases, and use cases depend on the domain. When a use case needs something from outside, such as saved bookings, it defines an interface and an adapter implements it.

The layers are packages in one Maven module. `ArchitectureTest` fails the build when a dependency points outwards.

## Alternatives

- **Controller, service and repository layers.** This is less code, but the booking rules would depend on the database classes.
- **One Maven module per layer.** The compiler would then enforce the boundaries. For an app this size, four build files cost more than they give back.

## Consequences

- The rules and use cases are tested without starting Spring or a database.
- Database rows and domain objects are separate classes, so some code only copies between them.
