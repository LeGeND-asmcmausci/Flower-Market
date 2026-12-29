# GULLAR · Flower Market

An Uzbek-language flower storefront for the web and Telegram Mini Apps.
Browse bouquets by category and colour, then manage the selection from a separate catalogue editor.

**Stack** · React, TypeScript, Tailwind CSS, Vite, Vercel Functions and JSONBin.

## Local development

Run npm ci and npm run dev for the storefront with local data.
Run node --test for isolated API tests and npm run build for a production bundle.
Use a Vercel preview with a separate test bin for integration testing.

## Deployment

The storefront falls back to its cached or built-in catalogue without server configuration.
The editor at /admin requires the server API. No default credential exists.

1. Revoke any previously exposed JSONBin master key and review the catalogue before enabling writes.
2. Create a private, catalogue-only bin containing a products array. Use a restricted JSONBin access key with read and update permissions.
3. Set JSONBIN_BIN (bin ID), JSONBIN_KEY (access key) and ADMIN_TOKEN (32 random bytes encoded as 64 lowercase hex characters) in the server environment. Never use a VITE_ prefix for secrets.
4. Redeploy. Sign in with username admin and the token from your password manager. Reloading clears the in-memory token. Rotate the token and redeploy to invalidate it.
5. Verify changes in a separate browser. Only the synced status confirms remote persistence.

GET /api/catalog returns public products. POST validates access. PUT replaces the catalogue and requires bearer authentication on every request. Use only over HTTPS.
