# auth

This bounded context owns API users, password hashes, Bearer token issuance and
admin-only user management.

Users are persisted in MongoDB and passwords are hashed with `bcryptjs`.
`POST /api/auth/token` validates credentials and returns a short-lived JWT. All
other business routes reload the user from MongoDB on each request so
deactivation applies immediately, even for already issued tokens.

The seeded users are `admin` and `demo`; their usernames and passwords come from
runtime configuration. Admin endpoints cannot deactivate the current admin,
cannot demote the current admin, and cannot leave the system without at least
one active admin.
