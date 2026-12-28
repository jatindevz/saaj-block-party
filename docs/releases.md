# Publishing Saaj

Push to `main` in [jatindevz/saaj-block-party](https://github.com/jatindevz/saaj-block-party). The [Storefront release workflow](../.github/workflows/storefront.yml) runs on GitHub. Find the deployed revision in [production deployments](https://github.com/jatindevz/saaj-block-party/deployments) or read the live [revision marker](https://saaj-block-party.shivam-3127.chatgpt.site/saaj-release.json).

## What happens on a push

1. GitHub cancels superseded checks, installs the locked dependencies, runs TypeScript and unit checks, builds the Worker and browser assets, initializes a disposable database and runs the integration suite.
2. A successful run uploads the production files with the exact commit ID. GitHub keeps the artifact for 14 days. The job has read-only repository permissions. It receives no Sites credentials.
3. A local Codex task checks the newest `main` revision every 15 minutes while the computer is awake and Codex is running. Keep the GitHub CLI and Codex signed in. Once the computer resumes, the next check picks up the newest eligible build. Intermediate revisions may be skipped. Checks use local Codex automation capacity.
4. The publisher checks the GitHub repository, branch, workflow ID, successful run and artifact checksum. It compares the build marker and public assets with the source and checks the current branch head again before publishing. Only the dedicated Sites checkout is updated.
5. The task uses the existing Sites publishing workflow with the same site, audience and D1 binding. After the live revision matches, the publisher records the release on GitHub. Green checks alone mean the build passed. The production record confirms publication.

## Operating the publisher

- To pause publishing, pause **Publish Saaj from main** in the local Codex app. GitHub checks will still run.
- If checks fail, fix the failure on `main` or rerun the failed workflow. If the build expired, run **Storefront release** manually on `main`.
- To restore storefront code, revert the affected change on `main` and push the revert. Keep applied database migrations in the tree. A code rollback cannot undo a database migration.
- Treat write access to `main` as production access. Keep changes in GitHub. A later release can replace edits made only in Sites.
- A [recovery copy of the release helper](../ops/sites/publish.py) lives in GitHub. The actual task uses a separate trusted copy on the deployment computer. Workflow or publisher changes require review before replacing that copy. This keeps downloaded project scripts out of the local deployment process.

## Recovery on a replacement computer

Set up the GitHub CLI, Python 3, Git, curl, Node 24, Codex and Sites. Use a dedicated directory outside the GitHub checkout. Copy the reviewed helper there. Put the existing Sites project ID in a local `project-id` file. Use the Sites skill to open the original project under `site/.sites-checkout`. Keep all release state outside version control.

Run `python3 publish.py check` to identify the candidate. For a ready revision, `python3 publish.py test <sha>` verifies it without preparing a deployment. The local task runs `stage <sha>`, packages the prepared build with Sites, then runs `gate <sha>` immediately before publication. After Sites confirms success, `done <sha> <sites-commit> <deployment-id>` checks the public marker, saves the local receipt and records the GitHub deployment. Never place credentials or the real hosting manifest in GitHub.
