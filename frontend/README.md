# CRM Frontend Documentation

This app is a React + Vite frontend for the CRM API. It provides:
- authentication (login/signup),
- protected app navigation,
- property management (create, list, edit, delete),
- client management (create, paginated list, edit, delete).

## Tech Stack

- React 19
- Vite 8
- React Router 7
- React Hook Form 7
- Native `fetch` through a shared API helper (`src/utils/api.js`)

## Run Locally

### 1) Install dependencies

```bash
npm install
```

### 2) Configure API base URL

The frontend reads `VITE_API_BASE_URL` and falls back to `https://localhost:7165` if not set.

Create a `.env` file in `frontend`:

```bash
VITE_API_BASE_URL=https://localhost:7165
```

### 3) Start development server

```bash
npm run dev
```

### 4) Other scripts

```bash
npm run build
npm run preview
npm run lint
```

## Routing and Access Control

Routes are defined in `src/App.jsx`:

- Public:
  - `/login`
  - `/signup`
- Protected (wrapped with `ProtectedRoute` + `AppLayout`):
  - `/properties`
  - `/clients`
- Fallback:
  - any unknown route redirects to `/properties`

`ProtectedRoute` checks authentication via `useAuth()` and redirects unauthenticated users to `/login`.

## Authentication Flow

Authentication is centralized in `src/state/AuthContext.jsx`.

- `login(email, password)` calls `POST /api/auth/login`
- `signup(username, email, password)` calls `POST /api/auth/signup`
- Successful responses store auth data in localStorage (`crm-auth`) via `src/state/auth-storage.js`
- `logout()` clears local storage and in-memory auth state

The provider exposes:
- `user`
- `token`
- `isAuthenticated`
- `login`, `signup`, `logout`

## API Integration Pattern

All HTTP calls use `apiRequest()` from `src/utils/api.js`.

Behavior:
- prefixes requests with `VITE_API_BASE_URL`
- auto-adds `Authorization: Bearer <token>` when token exists
- sends JSON payloads by default
- throws `Error(message)` for non-OK responses
- returns `null` for `204 No Content`, otherwise parsed JSON

This keeps pages/components simple and consistent.

## Feature Modules

### 1) Properties

Main page: `src/pages/PropertiesPage.jsx`

Supported actions:
- list properties (`GET /api/properties`)
- create property (`POST /api/properties`)
- edit property (`PUT /api/properties/:id`)
- delete property (`DELETE /api/properties/:id`)

UI notes:
- create/edit forms are shown in modal dialogs
- optimistic local update is used for create/edit/delete list state

Related components:
- `src/components/forms/PropertyForm.jsx`
- `src/components/modals/FormModal.jsx`
- `src/components/DataTable.jsx`

### 2) Clients

Main page: `src/pages/ClientsPage.jsx`

Supported actions:
- list clients with pagination (`GET /api/clients?page=<n>&pageSize=10`)
- create client (`POST /api/clients`)
- edit client (`PUT /api/clients/:id`)
- delete client (`DELETE /api/clients/:id`)
- load properties for association (`GET /api/properties`)

UI notes:
- add/edit uses `ClientForm` in a modal
- Add button is disabled until at least one property exists
- paginated table uses reusable `DataTable` pagination controls

Related components:
- `src/components/forms/ClientForm.jsx`
- `src/components/modals/FormModal.jsx`
- `src/components/DataTable.jsx`

## Reusable UI Components

- `DataTable.jsx`: generic table renderer with optional pagination
- `FormField.jsx`: shared input/select wrapper with label, hint, and validation error
- `FormModal.jsx`: lightweight click-outside-close modal shell
- `AppLayout.jsx`: shared authenticated shell with nav and logout

## State and Data Ownership

- Global auth state: `AuthProvider`
- Page-level data:
  - properties: local state in `PropertiesPage`
  - clients/properties/pagination: local state in `ClientsPage`
- Form state and validation: managed by React Hook Form inside each form component

## Error and Loading Handling

- Each page tracks local loading and error flags.
- Form components track submit/loading errors independently.
- API errors are surfaced to users through page or form error text.

## Directory Map

```text
src/
  components/
    common/
    forms/
    modals/
  pages/
  state/
  utils/
  App.jsx
  main.jsx
```

## Notes for Future Improvements

- Add unit/integration tests for auth and CRUD flows.
- Add request cancellation or stale-response guards for rapid navigation.
- Add toast notifications for success/error events.
- Consider centralizing server-state with a dedicated data library if complexity grows.
