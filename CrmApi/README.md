# CrmApi

Simplified CRM backend built with:
- ASP.NET Core 8 Web API
- Entity Framework Core + SQL Server
- JWT Authentication
- Swagger (development testing)

## What you need to run the project

1. **.NET 8 SDK**  
   Install from [dotnet.microsoft.com](https://dotnet.microsoft.com/download/dotnet/8.0)  
   Verify:
   ```bash
   dotnet --version
   ```

2. **SQL Server** (required by EF Core provider)
   - Windows: SQL Server Express or LocalDB
   - macOS/Linux: SQL Server in Docker, Azure SQL, or remote SQL Server

3. **EF Core CLI tool** (`dotnet-ef`)
   ```bash
   dotnet tool install --global dotnet-ef
   ```

4. **API testing tool** (one of these)
   - Swagger UI (included)
   - Postman / Insomnia

## Project setup

Open terminal in the project root (where `CrmApi.csproj` exists), then run:

```bash
dotnet restore
dotnet ef database update
dotnet run
```

App starts on URLs defined in `Properties/launchSettings.json`.

Swagger UI (development):  
`http://localhost:5290/swagger`

## Configuration

You can configure values in `appsettings.json`, or override by environment variables.

### Required values
- `ConnectionStrings:DefaultConnection`
- `Jwt:Key`
- `Jwt:Issuer`
- `Jwt:Audience`

### Example (macOS/Linux)
```bash
export ConnectionStrings__DefaultConnection="Server=localhost,1433;Database=CrmApiDb;User Id=sa;Password=Your_password123;TrustServerCertificate=True"
export Jwt__Key="your-long-random-secret-at-least-32-characters"
export Jwt__Issuer="CrmApi"
export Jwt__Audience="CrmApiUsers"
```

### Example (Windows PowerShell)
```powershell
$env:ConnectionStrings__DefaultConnection="Server=localhost;Database=CrmApiDb;Trusted_Connection=True;TrustServerCertificate=True"
$env:Jwt__Key="your-long-random-secret-at-least-32-characters"
$env:Jwt__Issuer="CrmApi"
$env:Jwt__Audience="CrmApiUsers"
```

## Data Model (ERD)

### PlantUML

```plantuml
@startuml

entity User {
  * Id : int
  --
  Username : string
  Email : string
  PasswordHash : string
  CreatedAt : datetime
}

entity Property {
  * Id : int
  --
  Title : string
  Address : string
  Price : decimal
  UserId : int
}

entity Client {
  * Id : int
  --
  Name : string
  Email : string
  Phone : string
  PropertyId : int
  UserId : int
}

User ||--o{ Property : owns
User ||--o{ Client : manages
Property ||--o{ Client : has

@enduml
```

## How to use the API quickly

1. Open Swagger.
2. Call `POST /api/auth/signup` to create a user.
3. Call `POST /api/auth/login` to get JWT token.
4. Click **Authorize** in Swagger and paste:  
   `Bearer <your_token>`
5. Test protected endpoints:
   - `/api/properties`
   - `/api/clients`

## Common commands

```bash
# Build project
dotnet build

# Run project
dotnet run

# Apply migrations to DB
dotnet ef database update

# Create new migration (after model changes)
dotnet ef migrations add MigrationName
```

## Troubleshooting

- **Cannot connect to SQL Server**: check `ConnectionStrings__DefaultConnection`.
- **JWT invalid / 401**: verify `Jwt__Key`, `Jwt__Issuer`, `Jwt__Audience` match app config.
- **`dotnet ef` not found**: install global tool and reopen terminal.

## Zip distribution (optional)

Create portable archive excluding build/system folders:

```bash
python3 << 'EOF'
import zipfile
from pathlib import Path
root = Path(".")
exclude_dir_names = {"bin", "obj", ".vs"}
with zipfile.ZipFile("CrmApi-portable.zip", "w", zipfile.ZIP_DEFLATED) as zf:
    for path in root.rglob("*"):
        if not path.is_file():
            continue
        rel = path.relative_to(root)
        if any(p in exclude_dir_names for p in rel.parts):
            continue
        if path.name == "CrmApi-portable.zip":
            continue
        if path.suffix.lower() == ".user":
            continue
        zf.write(path, arcname=(Path("CrmApi") / rel).as_posix())
print("Created CrmApi-portable.zip")
EOF
```