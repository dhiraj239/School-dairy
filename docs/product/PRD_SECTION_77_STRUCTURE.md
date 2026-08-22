# Product Documentation - PRD Section 77 (Project Structure)

## Specification Overview
Section 77 establishes the standardized folder hierarchy and separation of concerns for the School Diary platform.

### Directory Roles & Boundaries
- **`docs/`**: Subsystem documentation repository (Product, Tech, API, DB, Security, Design).
- **`frontend/`**: Single-Page Application client built with React and Tailwind CSS.
- **`backend/`**: Node.js & Express REST API with modular domain controllers.
- **`database/`**: Versioned SQL migrations, seeds, and schema snapshots.
- **`tests/`**: Unit, integration, contract, and end-to-end test suites.
- **`uploads/`**: Segregated, securely isolated media directories.
