# Mailflare plugins

`extensions.json` lists the Mailflare plugins. Mailflare reads it to check for updates.

It is written by a job, so do not edit it by hand. The job runs every hour, and on demand from the **Actions** tab.

## What gets listed

Every public repository named `plugin-<id>` in this organization that has a published release.

| Field | Taken from |
| --- | --- |
| `id`, `name`, `kind`, `description` | `package.json` of the latest release |
| `version`, `mailflare`, `sdk`, `requires` | `package.json` of the latest release |
| `publishedAt`, `notes` | the latest release |
| `repository` | the repository |
| `content` | `README.md` on the default branch |
| `icon` | `icon.png` on the default branch, or the address in `package.json`; `null` when there is none |

To change a plugin's page text or icon, edit its `README.md` or `icon.png`. To show a new version, publish a release.

GitHub pauses scheduled jobs after 60 days without changes to this repository; enable it again in the **Actions** tab.
