# Contributing to Praevor

Thanks for helping out. By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

Found a bug or have an idea? Open an issue using the bug report or suggestion template. For security problems, follow the [Security Policy](SECURITY.md) instead of opening a public issue.

## Setup

You need Node.js 22.12 or newer (CI uses 24), pnpm, a PostgreSQL database and your own Discord application. Make sure pre-commit hooks are enabled for git.

1. Fork and clone the repo
2. `pnpm install`
3. Copy `.env.example` to `.env` and fill it out
4. Add `DATABASE_URL=postgresql://user:password@localhost:5432/praevor` to `.env`, pointing at your database
5. `pnpm drizzle-kit migrate` to create the tables
6. `pnpm build`, then `pnpm run deploy` to register the slash commands (the `run` is required)
7. `pnpm start`

## Where things go

| What                      | Where                |
| ------------------------- | -------------------- |
| Slash commands            | `src/commands/`      |
| Commands for ERLC servers | `src/commands/erlc/` |
| Discord event handlers    | `src/events/`        |
| Shared helper functions   | `src/util/`          |
| Database schema           | `src/db/schema.ts`   |
| Shared types              | `src/types/`         |
| Generated migrations      | `drizzle/`           |

Check `src/util/` before writing a new helper.

### Commands and events

Use one file per command or event, with the object as the default export. Files are loaded automatically. Local imports end in `.js`, even though the source is `.ts`.

```ts
import type { Command } from './index.js';

export default {
	data: {
		name: 'hello',
		description: 'Says hello',
	},
	async execute(interaction) {
		await interaction.reply('Hello!');
	},
} satisfies Command;
```

Events look the same, with `name`, `execute` and an optional `once`, and use `satisfies Event<...>`.

Run `pnpm build` and `pnpm run deploy` again after adding a command or changing its `data`.

### Commands that use the ERLC API

Rate limit them with `isLimited` from `src/util/rateLimiter.ts`. See `src/commands/erlc/teleport.ts` for an example, including the permission check with `getRank`.

### Database changes

1. Edit `src/db/schema.ts`
2. Run `pnpm drizzle-kit generate`
3. Run `pnpm drizzle-kit migrate`
4. Commit the new folder in `drizzle/` together with the schema change

Don't edit migrations that are already on `main`.

### Environment variables

Add new ones to both `.env.example` and the `environment` list in `docker-compose.yaml`.

## Code style

Prettier and ESLint handle this. A pre-commit hook formats your staged files.

- `pnpm format` fixes what it can
- `pnpm format:check`, `pnpm lint` and `pnpm build` must pass, as CI runs all three

## Branches

Branch off `main` and name the branch after the work:

- `feature/teleport`
- `fix/user-permissions`

## Commit messages

Format: `type(scope): short description`. The scope is optional if you are making something completly new and not adding something to something that already exists.

| Type     | Use for                        |
| -------- | ------------------------------ |
| `feat`   | Something new                  |
| `fix`    | A bug fix                      |
| `update` | A change to existing behaviour |
| `remove` | Removing code or behaviour     |
| `format` | Formatting only                |
| `chore`  | Dependencies and maintenance   |

Examples from this repo:

```
feat: version command
fix(rateLimiter): show remaining time instead of elapsed time
update(client): only require the guilds intent
```

Keep each commit to one change.

## Pull requests

1. Push your branch and open a pull request against `main`
2. Fill out the pull request template
3. Make sure CI passes
