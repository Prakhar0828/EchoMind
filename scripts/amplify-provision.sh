#!/usr/bin/env bash
# Provision / update AWS Amplify Hosting for this repo using only the AWS CLI.
# Reads secrets from your environment (e.g. ~/.zshrc via: zsh -ilc './scripts/amplify-provision.sh')
#
# Required in the shell:
#   OPENAI_API_KEY
#   AMPLIFY_GITHUB_PAT_READONLY  (GitHub PAT for Amplify — see AWS docs; classic: repo + admin:repo_hook)
#
# Optional:
#   AWS_REGION / AWS_DEFAULT_REGION  (default: us-east-1)
#   AMPLIFY_APP_NAME  (default: EchoMind)
#   AMPLIFY_GITHUB_REPO  (default: https://github.com/Prakhar0828/EchoMind.git)
#   AMPLIFY_BRANCH  (default: main)

set -euo pipefail

: "${OPENAI_API_KEY:?Set OPENAI_API_KEY in the environment (e.g. export in ~/.zshrc)}"
: "${AMPLIFY_GITHUB_PAT_READONLY:?Set AMPLIFY_GITHUB_PAT_READONLY for GitHub API (PAT); not stored in this script}"

BRANCH_ENV="OPENAI_API_KEY=${OPENAI_API_KEY}"
if [[ -n "${OPENAI_STRUCTURE_MODEL:-}" ]]; then
  BRANCH_ENV="${BRANCH_ENV},OPENAI_STRUCTURE_MODEL=${OPENAI_STRUCTURE_MODEL}"
fi

REGION="${AWS_REGION:-${AWS_DEFAULT_REGION:-us-east-1}}"
APP_NAME="${AMPLIFY_APP_NAME:-EchoMind}"
REPO="${AMPLIFY_GITHUB_REPO:-https://github.com/Prakhar0828/EchoMind.git}"
BRANCH="${AMPLIFY_BRANCH:-main}"

echo "Using region: ${REGION}"

existing_id="$(aws amplify list-apps --region "${REGION}" --query "apps[?name=='${APP_NAME}'].appId | [0]" --output text)"
if [[ "${existing_id}" == "None" || -z "${existing_id}" ]]; then
  echo "Creating Amplify app '${APP_NAME}'…"
  APP_ID="$(aws amplify create-app \
    --name "${APP_NAME}" \
    --repository "${REPO}" \
    --access-token "${AMPLIFY_GITHUB_PAT_READONLY}" \
    --platform WEB_COMPUTE \
    --enable-branch-auto-build \
    --region "${REGION}" \
    --query 'app.appId' \
    --output text)"
  echo "Created appId=${APP_ID}"
else
  APP_ID="${existing_id}"
  echo "Found existing appId=${APP_ID}"
fi

if ! aws amplify get-branch --app-id "${APP_ID}" --branch-name "${BRANCH}" --region "${REGION}" &>/dev/null; then
  echo "Creating branch ${BRANCH}…"
  aws amplify create-branch \
    --app-id "${APP_ID}" \
    --branch-name "${BRANCH}" \
    --stage PRODUCTION \
    --enable-auto-build \
    --region "${REGION}" \
    --environment-variables "${BRANCH_ENV}" \
    --query 'branch.{branchName:branchName,stage:stage,enableAutoBuild:enableAutoBuild}' \
    --output table
else
  echo "Updating branch ${BRANCH} environment variables…"
  aws amplify update-branch \
    --app-id "${APP_ID}" \
    --branch-name "${BRANCH}" \
    --region "${REGION}" \
    --environment-variables "${BRANCH_ENV}" \
    --query 'branch.{branchName:branchName,stage:stage}' \
    --output table
fi

echo "Starting a release build on ${BRANCH}…"
aws amplify start-job \
  --app-id "${APP_ID}" \
  --branch-name "${BRANCH}" \
  --job-type RELEASE \
  --region "${REGION}" \
  --query 'jobSummary.{jobId:jobId,status:status}' \
  --output table

DOMAIN="$(aws amplify get-app --app-id "${APP_ID}" --region "${REGION}" --query 'app.defaultDomain' --output text)"
echo "App default domain: https://${DOMAIN}"
echo "Typical branch URL: https://${BRANCH}.${APP_ID}.amplifyapp.com"
