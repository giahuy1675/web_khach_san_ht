# HotelManagement

The project was generated using the [Clean.Architecture.Solution.Template](https://github.com/jasontaylordev/CleanArchitecture) version 11.0.0.

## Prerequisites

- The [.NET SDK](https://dotnet.microsoft.com/download) for `net10.0` (`global.json` sets the minimum version)
- [Node.js](https://nodejs.org/) (LTS), if the solution includes an Angular or React client
- PostgreSQL Server running locally on `localhost:5432`.
- Docker Desktop or Podman is needed only to run the functional tests, which start PostgreSQL through Aspire.

Alternatively, open the solution in the included [Dev Container](#dev-container), which has everything installed.

## Build

Run `dotnet build` to build the solution.

## Run

Start the local PostgreSQL service, then run the Web API directly:

```bash
dotnet run --project ./src/Web
```

The HTTPS API and Scalar reference are available at `https://localhost:7068` and `https://localhost:7068/scalar`.

## PostgreSQL

Create a local database named `hotel_management` in PostgreSQL before starting the API.

Store the local PostgreSQL connection string as a Web project user secret; do not put credentials in `appsettings.json`:

```bash
dotnet user-secrets set "ConnectionStrings:hotel_management" "Host=localhost;Port=5432;Database=hotel_management;Username=postgres;Password=<YOUR_LOCAL_PASSWORD>" --project ./src/Web
```

Optionally configure local seed-account passwords in User Secrets:

```bash
dotnet user-secrets set "SeedUsers:AdministratorPassword" "<YOUR_ADMIN_PASSWORD>" --project ./src/Web
dotnet user-secrets set "SeedUsers:ReceptionistPassword" "<YOUR_RECEPTIONIST_PASSWORD>" --project ./src/Web
```

The development initializer applies EF Core migrations and then seeds data after connecting to this database. Functional tests use Aspire's separate PostgreSQL test host.

## Code Styles & Formatting

The template includes [EditorConfig](https://editorconfig.org/) support to help maintain consistent coding styles for multiple developers working on the same project across various editors and IDEs. The **.editorconfig** file defines the coding styles applicable to this solution.

## Code Scaffolding

The template includes support to scaffold new commands and queries.

Start in the `./src/Application/` folder.

Create a new command:

```
dotnet new ca-usecase --name CreateTodoList --feature-name TodoLists --usecase-type command --return-type int
```

Create a new query:

```
dotnet new ca-usecase -n GetTodos -fn TodoLists -ut query -rt TodosVm
```

If you encounter the error *"No templates or subcommands found matching: 'ca-usecase'."*, install the template and try again:

```bash
dotnet new install Clean.Architecture.Solution.Template::11.0.0
```

## Test

The solution contains unit, integration, and functional tests.

To run the tests:
```bash
dotnet test
```

## Dev Container

The `.devcontainer` folder configures a [Dev Container](https://containers.dev/) with the .NET SDK, the Aspire CLI, Docker and (for Angular or React solutions) Node.js. In VS Code, install the Dev Containers extension and select **Reopen in Container**, or open the repository in GitHub Codespaces. See [.devcontainer/README.md](.devcontainer/README.md) for details, including the certificate warning you may see in your browser.

## Deploy

To deploy the solution to Azure, see the [deployment guide](https://cleanarchitecture.jasontaylor.dev/docs/getting-started/deployment/).

## Architectural Decisions

Key design decisions are documented as [Architecture Decision Records](docs/decisions/).

## Help
To learn more about the template go to the [project website](https://cleanarchitecture.jasontaylor.dev). Here you can find additional guidance, request new features, report a bug, and discuss the template with other users.