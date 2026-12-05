# Example tests

Other test examples using the AutoX Core Library features are shared here:
https://github.aus.thenational.com/qe/autox-jest-base

They are available in all published AutoX frameworks in the same way. You can access them with `qe.`

## Examples:
- `qe.api.` to access the Axios Library
- `qe.data.` Load CSVs or JSON files to maps, or to randomise dates, numbers or strings
- `qe.confluence.` to write things to Confluence spaces - good for backing up reports
- `qe.db.` to access the DB tools for:
  - `qe.db.getPostgres()` / `qe.db.getPostgres('label')`
  - `qe.db.getDynamoDB()` / `qe.db.getDynamoDB('label')`
  - `qe.db.getOracle()` / `qe.db.getOracle('label')`
  - `qe.db.getMSSql()` / `qe.db.getMSSql('label')`
- `qe.files.` to open files, write to directories
- `qe.qTest.` to write to Test solution for project integration
- `qe.darkly.` to modify LaunchDarkly toggels for your application
- `qe.goc.` to add patterns for your applications TVT execution for the GOC.
- `qe.performance.` to add transaction timings for your solution
- And much, much more...
