# EchoMind

Voice notes: record in the browser, transcribe with Whisper, structure into sections, **action checklists** (saved per device), and **categories** (Office, Productivity, Home, General). Data lives in **IndexedDB** on this browser.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Set `OPENAI_API_KEY` in `.env.local` or your environment.

## Deploy to AWS (Amplify, CLI)

From the repo root (secrets in `~/.zshrc` or env):

```bash
zsh -ilc './scripts/amplify-provision.sh'
```

**Required:** `OPENAI_API_KEY`, `AMPLIFY_GITHUB_PAT_READONLY`. **Optional:** `OPENAI_STRUCTURE_MODEL`, `AWS_REGION` (default `us-east-1`), `AMPLIFY_APP_NAME` (default **EchoMind**), `AMPLIFY_GITHUB_REPO`, `AMPLIFY_BRANCH`.

Build: [`amplify.yml`](amplify.yml). After a successful job, open **`https://main.<appId>.amplifyapp.com`** (get `appId` from `aws amplify list-apps`).

## Layout

| Path | Role |
|------|------|
| [`components/HomeRecorder.tsx`](components/HomeRecorder.tsx) | Record → transcribe → structure |
| [`components/SessionLibrary.tsx`](components/SessionLibrary.tsx) | By day, category filter, daily checklist |
| [`lib/idb.ts`](lib/idb.ts) | IndexedDB |
| [`app/api/transcribe/route.ts`](app/api/transcribe/route.ts) | Whisper |
| [`app/api/structure/route.ts`](app/api/structure/route.ts) | Structured JSON |
| [`scripts/amplify-provision.sh`](scripts/amplify-provision.sh) | AWS CLI provision + release build |
