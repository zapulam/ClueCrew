# Firebase Hosting deployment

ClueCrew uses the existing Firebase project `cluecrew-c74bd`. The deploy workflow publishes `dist/` to [cluecrew-c74bd.web.app](https://cluecrew-c74bd.web.app/). The codemaster phones continue to use the Realtime Database in that project. Hosting deployments use `--only hosting`.

## One-time setup

1. Open the [ClueCrew Firebase project](https://console.firebase.google.com/project/cluecrew-c74bd/hosting), select **Build → Hosting**, and click **Get started** if prompted. This repository already contains the Hosting configuration.
2. Open [Google Cloud Shell](https://console.cloud.google.com/?cloudshell=true&project=cluecrew-c74bd) as a project administrator. Run the commands below to create a Hosting deploy service account and let GitHub Actions impersonate it. The provider checks the repository's numeric ID, the `main` branch, and the `production` environment.

```bash
PROJECT_ID=cluecrew-c74bd
GITHUB_REPO=zapulam/ClueCrew
SA=github-deploy
SA_EMAIL="$SA@$PROJECT_ID.iam.gserviceaccount.com"
PROJECT_NUMBER=$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')
REPO_ID=$(curl -fsS "https://api.github.com/repos/$GITHUB_REPO" | python3 -c 'import json, sys; print(json.load(sys.stdin)["id"])')

gcloud services enable iamcredentials.googleapis.com sts.googleapis.com --project "$PROJECT_ID"
gcloud iam service-accounts create "$SA" --project "$PROJECT_ID" --display-name "GitHub Deploy"

for ROLE in roles/firebasehosting.admin roles/serviceusage.serviceUsageConsumer; do
  gcloud projects add-iam-policy-binding "$PROJECT_ID" --member "serviceAccount:$SA_EMAIL" --role "$ROLE" --condition=None
done

gcloud iam workload-identity-pools create github \
  --project "$PROJECT_ID" --location global --display-name "GitHub Deploy"
gcloud iam workload-identity-pools providers create-oidc github-actions \
  --project "$PROJECT_ID" --location global --workload-identity-pool github --display-name "GitHub Deploy" \
  --issuer-uri "https://token.actions.githubusercontent.com" \
  --attribute-mapping "google.subject=assertion.sub,attribute.repository_id=assertion.repository_id,attribute.ref=assertion.ref,attribute.environment=assertion.environment" \
  --attribute-condition "assertion.repository_id == '$REPO_ID' && assertion.ref == 'refs/heads/main' && assertion.environment == 'production'"

gcloud iam service-accounts add-iam-policy-binding "$SA_EMAIL" --project "$PROJECT_ID" \
  --role roles/iam.workloadIdentityUser \
  --member "principalSet://iam.googleapis.com/projects/$PROJECT_NUMBER/locations/global/workloadIdentityPools/github/attribute.repository_id/$REPO_ID"

gcloud iam workload-identity-pools providers describe github-actions \
  --project "$PROJECT_ID" --location global --workload-identity-pool github --format 'value(name)'
echo "$SA_EMAIL"
```

3. In the [GitHub repository settings](https://github.com/zapulam/ClueCrew/settings/environments), create an environment named `production`. Under **Deployment branches and tags**, select **Selected branches and tags** and add a branch rule for `main`. Add the repository owner as a required reviewer.
4. Add these two **Environment variables** in `production`.

   | Variable | Value |
   | --- | --- |
   | `GCP_WORKLOAD_IDENTITY_PROVIDER` | The provider resource path printed by `gcloud … providers describe` |
   | `GCP_SERVICE_ACCOUNT` | The printed service account email |

5. In **Settings → Rules → Rulesets**, require the GitHub Actions `ci` check before merging into `main`.

## First deployment

Merge the migration into `main`. After `ci` passes, the required reviewer can approve the `production` deployment from the **Build and deploy** workflow run. Check that `deploy` passes after approval. If the first deploy fails immediately after creating the identity pool and provider, give Google Cloud a few minutes to propagate the settings, then rerun the workflow.

Open the Firebase Hosting URL, start a game, and scan the room QR code with a phone. Confirm that the link uses the Firebase Hosting domain and that a phone guess updates the board. After confirming the new site, retire the old GitHub Pages site if you no longer need the old address.

## Using a different Firebase project

Create a Realtime Database in locked mode, update the project ID and database URL in `src/lib/firebaseConfig.js`, and set the default project in `.firebaserc`. Update the Hosting links and repeat the deployment setup for that project and repository. Publish the database rules once using an account with Realtime Database access.

```bash
npx --yes firebase-tools@15.37.0 login
npx --yes firebase-tools@15.37.0 deploy --only database
```

## Hosting headers

`firebase.json` caches Vite's hashed assets and makes the browser revalidate the page. The Content Security Policy permits the Realtime Database WebSocket and its long-polling fallback, plus the blob worker used by the reveal animation.
