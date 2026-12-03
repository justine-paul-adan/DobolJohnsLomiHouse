# Dobol John's Lomi House

A web-based restaurant ordering system for Dobol John's Lomi House.

The application is being developed as a full-stack web application with a React.js frontend and ASP.NET Core Web API backend.

## Technology Stack

### Frontend
- React.js
- JavaScript
- Vite
- ESLint

### Backend
- ASP.NET Core Web API
- C#
- RESTful API
- OpenAPI / Swagger UI
- Dependency Injection
- CORS

### Database
- SQL Server
- Entity Framework Core

### Development Tools
- Visual Studio
- Git
- GitHub

## Project Structure

```text
DobolJohnsLomiHouse/
│
├── WebAPI/
│   ├── Controllers/
│   ├── DTOs/
│   ├── Data/
│   ├── Middleware/
│   ├── Migrations/
│   ├── Models/
│   ├── Properties/
│   ├── Services/
│   └── Program.cs
│
├── clientapp/
│   ├── public/
│   ├── src/
│   ├── .env.example
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
├── README.md
└── DobolJohnsLomiHouse.slnx
```

## Running the Backend

Open the solution in Visual Studio and run the `WebAPI` project.

The development API currently runs on:

```text
https://localhost:7253
```

Swagger UI:

```text
https://localhost:7253/swagger
```

OpenAPI document:

```text
https://localhost:7253/openapi/v1.json
```

## Running the Frontend

Open a terminal inside the `clientapp` directory:

```text
npm install
npm run dev
```

The Vite development server runs at:

```text
http://localhost:5173
```

## Environment Configuration

The frontend uses Vite environment variables for the API URL.

Development:

```text
VITE_API_BASE_URL=https://localhost:7253
```

The example environment file is:

```text
clientapp/.env.example
```

Environment-specific files containing actual configuration values should not be committed when they contain sensitive information.

## Current Development Status

Phase 1 focuses on establishing the project foundation:

- Solution created
- ASP.NET Core Web API created
- React.js + Vite frontend created
- OpenAPI configured
- Swagger UI configured
- CORS configured
- React-to-API communication verified
- Git repository configured
- GitHub repository connected

## Future Development

The system will be developed incrementally. Planned functionality includes restaurant menu management, ordering, cart functionality, checkout/payment flow, order management, and administrative functionality.

Production deployment will be configured after the application has been developed and tested locally.

## Development Approach

The project follows:

- Layered architecture
- SOLID principles
- Dependency Injection
- DTO-based API contracts
- Service-based business logic
- Asynchronous programming
- Validation
- Middleware
- Unit testing for important business logic

Development will be performed incrementally, with each major feature tested before moving to the next phase.