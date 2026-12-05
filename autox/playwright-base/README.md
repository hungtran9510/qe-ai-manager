# autox-playwright-base

## Using this project:

### Prerequisite (one time only!)
- UPDATE `package.json`:
  - `name` field with the name for your project
- If running locally, you can use docker (with Rancher Desktop)
  - Update `pwDocker` script with your repository path here: `<update-repo-path>`
  - you can get the version number for the image here
- Then run the initialisation command. This will install the required artifacts in your system for browser interaction. It should only be required once.
  `pnpm init`

### Install:
  `pnpm i`

### Build:
Not required unless you are doing something intricate in support files. This will be project dependant.

### Test:
  `pnpm test`
or for debug, you may want to open the Playwright Utility with UI active (to watch the execution),
However this option will only become available once we have cleared the Santa approvals.
  `pnpm ui`
