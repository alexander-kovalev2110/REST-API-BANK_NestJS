# NestJS Architecture

* **[Project description](https://github.com/alexander-kovalev2110/full-stack-web-proj_REST-API-BANK/blob/master/PHP-test.pdf)**
* **[Swagger (OpenAPI)](https://alexander-kovalev2110.github.io/full-stack-web-proj_REST-API-BANK/Swagger-OpenAPI/dist/index.html)**

This project is built with **TypeScript + NestJS + Prisma ORM** and follows the principles of **Hexagonal Architecture (Ports and Adapters)** and **Domain-Driven Design (DDD)**. It features a strict separation between HTTP presentation, application, and domain logic using the official NestJS **CQRS** package (`@nestjs/cqrs`).

The architecture ensures predictable data flow:

**Command (Write) Flow:**
```
FE → Server (NestJS) → JwtAuthGuard → ValidationPipe → Controller → CommandBus (@nestjs/cqrs) → CommandHandler → Domain Entities → Repository Port → Prisma Adapter → JSON Response → FE
```

**Query (Read) Flow:**
```
FE → Server (NestJS) → JwtAuthGuard → ValidationPipe → Controller → QueryBus (@nestjs/cqrs) → QueryHandler → Query Port → Prisma Adapter → Response DTO → JSON Response → FE
```

---

## Architectural Principles

*   **Hexagonal Architecture (Ports & Adapters)** — The core domain and application layers are isolated from external technical dependencies. They communicate with the outside world using abstract interfaces ("Ports"). Frameworks, databases, security, and external APIs are treated as external "Adapters" located strictly in the Infrastructure layer.
*   **Domain-Driven Design (DDD)** — The codebase is structured around business contexts and subdomains (`Customer` and `Transaction`). Domain aggregates and entities protect business invariants, while repository interfaces abstract data persistence.
*   **Separation of Concerns** — Each layer has a single responsibility.
*   **Thin Controllers / Fat Domain & Handlers** — Controllers only delegate to NestJS command/query buses; business rules are enforced inside domain models, and orchestration lives in handler classes.
*   **DTO-driven boundaries** — Request and response models are explicit and decoupled from domain objects.
*   **Domain-first approach** — Application handlers operate on domain entities and interfaces, abstracting database infrastructure.
*   **Explicit CQRS data flow** — Clear separation of write actions (Commands) and read actions (Queries) with no side effects.

---

## Request Lifecycle Overview

### 1. Server Layer (HTTP Entry Point)
*   **Purpose:** Handles the incoming HTTP request and bootstraps the NestJS application.
*   **Flow:** `Incoming HTTP Request → src/main.ts`

### 2. Security / Authentication Layer
*   **Purpose:** Handles authentication and authorization.
*   **Responsibilities:**
    *   JWT authentication (resolving endpoints via tokens).
    *   Checking user permissions.
    *   Resolving the authenticated `Customer` entity.
    *   Flow: `FE → App → JwtAuthGuard (assigned to request.user)`
    *   Accessing current user in controllers via custom parameter decorator `@CurrentUser()`.

### 3. Validation Layer (class-validator / class-transformer)
*   **Purpose:** Automatically deserializes, maps, and validates HTTP request data (body, query parameters) directly into DTO models.
*   **Mechanism:** Registered as global `ValidationPipe` with `transform: true` in [main.ts](file:///d:/KA/tests/github/REST-API-BANK_NestJS/src/main.ts).

### 4. DTO Layer (Request Models)
*   **Purpose:** Strongly typed input definitions protecting application boundaries.
*   **Structure:**
    *   [src/api/DTO/](file:///d:/KA/tests/github/REST-API-BANK_NestJS/src/api/DTO) (e.g. `RegisterRequest`, `LoginRequest`, `AmountTransactionRequest`, `FilterTransactionRequestDto`)
*   **Characteristics:**
    *   Strict typing with class properties.
    *   Validation decorators from `class-validator` (`@IsNotEmpty`, `@IsPositive`, etc.).
    *   Type conversion decorators from `class-transformer` (`@Type(() => Number)`).

### 5. Controller Layer (HTTP Orchestration)
*   **Purpose:** Coordinates request handling without containing business or persistence logic.
*   **Characteristics:**
    *   No validation logic.
    *   No database interaction.
    *   Executes commands or queries through NestJS CommandBus and QueryBus.
*   **Structure:**
    *   [src/api/controllers/](file:///d:/KA/tests/github/REST-API-BANK_NestJS/src/api/controllers) (e.g. `customer.controller.ts`, `transaction.controller.ts`)

### 6. Command/Query Bus
*   **Purpose:** Decouples controllers from handlers.
*   **Structure:** Official `@nestjs/cqrs` `CommandBus` and `QueryBus`.

### 7. Handler Layer (Application Logic)
*   **Purpose:** Implements application-level orchestration and transactional boundaries.
*   **Responsibilities:**
    *   Retrieve domain entities from repository ports.
    *   Trigger state modifications on domain aggregates.
    *   Save changed entities back to persistent storage.
*   **Structure:**
    *   [src/application/customer/command/](file:///d:/KA/tests/github/REST-API-BANK_NestJS/src/application/customer/command) (e.g. `RegisterCustomerHandler.ts`, `LoginCustomerHandler.ts`)
    *   [src/application/transaction/command/](file:///d:/KA/tests/github/REST-API-BANK_NestJS/src/application/transaction/command) (e.g. `CreateTransactionHandler.ts`)
    *   [src/application/transaction/query/](file:///d:/KA/tests/github/REST-API-BANK_NestJS/src/application/transaction/query) (e.g. `GetTransactionListHandler.ts`)

### 8. Repository Layer (Data Access Interfaces)
*   **Purpose:** Encapsulate database retrieval and persistence.
*   **Structure:**
    *   Domain interfaces (Ports): [CustomerRepository.ts](file:///d:/KA/tests/github/REST-API-BANK_NestJS/src/domain/customer/CustomerRepository.ts) and [TransactionRepository.ts](file:///d:/KA/tests/github/REST-API-BANK_NestJS/src/domain/transaction/TransactionRepository.ts).
    *   Infrastructure implementations (Adapters): [src/infrastructure/persistence/](file:///d:/KA/tests/github/REST-API-BANK_NestJS/src/infrastructure/persistence) (e.g., `PrismaCustomerRepository.ts`, `PrismaTransactionRepository.ts`, `PrismaTransactionListQuery.ts`).

### 9. Domain Layer (Entities & Exceptions)
*   **Purpose:** Represent core business models, rules, and validation invariants.
*   **Structure:**
    *   [src/domain/customer/](file:///d:/KA/tests/github/REST-API-BANK_NestJS/src/domain/customer)
    *   [src/domain/transaction/](file:///d:/KA/tests/github/REST-API-BANK_NestJS/src/domain/transaction)
*   **Characteristics:**
    *   Free from framework/HTTP concerns.
    *   Isolated business rules.

---

## Exception Handling & Validation

1.  **Request Payload & Query Validation:**
    Occurs automatically via the global NestJS `ValidationPipe`. Any validation violations are globally caught and returned as a formatted `400 Bad Request` response.
2.  **Domain Exception Handling:**
    Domain-level exceptions (e.g. `CustomerAlreadyExistsException`, `TransactionNotFoundException`) extend [DomainException](file:///d:/KA/tests/github/REST-API-BANK_NestJS/src/domain/shared/DomainException.ts) which defines the target HTTP status. They are globally intercepted by [DomainExceptionFilter.ts](file:///d:/KA/tests/github/REST-API-BANK_NestJS/src/api/filters/DomainExceptionFilter.ts) and converted to consistent JSON responses.

---

## Folder Structure Overview

```
src/
  api/                      # Primary (Driving) Adapters
    controllers/            # HTTP Entry Points (customer.controller.ts, transaction.controller.ts)
    decorators/             # Param injector decorators (CurrentUser.ts)
    DTO/                    # Request payload mapping models
    filters/                # Global exception filters (DomainExceptionFilter.ts)
    guards/                 # Authorization guards (JwtAuthGuard.ts)
  domain/                   # Core business logic & entities
    customer/               # Customer domain entity, interfaces, exceptions
    transaction/            # Transaction domain entity, interfaces, exceptions
    shared/                 # Base domain exceptions (DomainException, AccessDeniedException)
  application/              # Application orchestration & Use cases
    customer/               # Customer Commands, Handlers, DTOs
    transaction/            # Transaction Commands, Queries, Handlers
  infrastructure/           # Secondary (Driven) Adapters
    database/               # Prisma database connection lifecycle (prisma.service.ts, prisma.module.ts)
    persistence/            # Prisma mapping repositories and query database adapters
    security/               # Password hashing & Token generation adapters
```

---

## Running Tests

The test suite is built using **Jest** and covers Customer and Transaction service logic.

### Commands to Run Tests

*   Run all tests:
    ```bash
    npm run test
    ```
*   Run tests with coverage:
    ```bash
    npm run test:cov
    ```

---

## Core Philosophy

Backend is responsible for:
*   Enforcing business rules and protecting domain integrity.
*   Validating all input parameter structures.
*   Providing clean port-adapter boundaries for ease of testing.
*   Returning structured contracts instead of raw internal database records.

## Configuration and data compatibility

Copy .env.example to .env and provide a database URL, a generated JWT_SECRET (for example, openssl rand -base64 48), and comma-separated CORS_ALLOWED_ORIGINS. Start scripts load .env using Node's --env-file option (Node 20.6 or newer). The application refuses a missing or weak JWT secret. Keep .env out of source control.

The shared schema migration is owned by the PHP backend repository. Apply it there exactly once to the shared database before deploying this server; do not run Prisma schema migrations against the shared database. Prisma maps the amount column as DECIMAL(14, 2). Amounts are limited to two decimal places and 999999999999.99. Responses use a shared transaction-list shape and UTC ISO-8601 timestamps. Registration requires 12–72 characters (maximum 72 UTF-8 bytes); login errors do not reveal whether a username exists.
