# Mailflare plugins

`extensions.json` lists the Mailflare plugins. Mailflare reads it to offer installs and to check for updates.

Nothing rebuilds it. To add a plugin or release a new version, open a pull request that changes its entry in `extensions.json`. A maintainer reviews and merges it.

## Entry fields

| Field | Meaning |
| --- | --- |
| `id`, `name`, `kind`, `description` | From the plugin's `package.json` (`mailflare` block). `kind` is `app`, `feature`, `provider` or `database` |
| `author` | Optional, who made it |
| `icon` | Address of an image, or `null` |
| `content` | The plugin's `README.md` text, shown on its page |
| `repository` | `owner/repository` where releases are published |
| `version`, `publishedAt`, `notes` | The latest GitHub release: version, publish time, release notes |
| `mailflare`, `sdk`, `requires` | Version ranges the plugin works with, and the plugins it needs |
| `oldNames` | Optional, former ids if the plugin was renamed |

Keep entries sorted by `id`, one entry per plugin, tabs for indentation. The `id` must not be used by another entry or be one of its `oldNames`. Change only your own entry.

## New version

Publish the release in the plugin's repository first, then open a pull request that updates `version`, `publishedAt`, `notes`, the ranges, and `description` / `content` if they changed.
