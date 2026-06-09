# qa-ai-pipeline

AI-powered QA automation pipeline. Reads a user story, calls the Claude API to generate manual test cases, converts them into Playwright TypeScript tests, runs 10,000 tests in parallel across 5 shards via Jenkins on Docker, and stores the full report in AWS S3.

## Architecture

```
User story (story.md)
  → Claude API (generate manual tests)
  → Claude API (generate Playwright .spec.ts)
  → Jenkins on Docker (triggers pipeline)
  → 5 parallel EC2 shards (Playwright execution)
  → AWS S3 (merged HTML report + presigned URL)
```

## Stack

| Layer | Technology |
|---|---|
| AI test generation | Anthropic Claude API (claude-sonnet-4) |
| Test framework | Playwright + TypeScript |
| CI/CD | Jenkins running in Docker |
| Parallel execution | Playwright sharding (5 shards × 4 workers) |
| Report storage | AWS S3 + presigned URLs |
| Monitoring | AWS CloudWatch |

## Quick start

### 1. Clone and install

```bash
git clone https://github.com/yourusername/qa-ai-pipeline.git
cd qa-ai-pipeline

# Node dependencies
npm install

# Python dependencies
pip install -r requirements.txt

# Playwright browsers
npx playwright install --with-deps chromium
```

### 2. Configure environment

```bash
cp .env .env
# Edit .env — add your Anthropic API key and AWS credentials
```

### 3. Run the full pipeline locally

```bash
# Step 1: Generate manual test cases from user story
python3 src/generate_tests.py

# Step 2: Generate Playwright specs from manual tests
python3 src/generate_playwright.py

# Step 3: Run tests (all shards locally)
npx playwright test

# Step 4: Upload report to S3
python3 src/upload_reports.py
```

Or run everything in one command:

```bash
npm run pipeline:full
```

### 4. Start Jenkins in Docker

```bash
docker-compose up -d
open http://localhost:8080
```

In Jenkins:
1. Install suggested plugins
2. Add credentials: `anthropic-api-key`, `aws-access-key-id`, `aws-secret-access-key`
3. New Item → Pipeline → point to `Jenkinsfile`
4. Build Now

## Sharding explained

With 5 shards and 4 workers per shard, 20 browsers run simultaneously. At ~0.3s per test average, 10,000 tests complete in roughly 5–6 minutes total (time = slowest shard, not sum).

```
Jenkins triggers 5 parallel stages
  Shard 1/5 → 2,000 tests → blob-report/1.zip
  Shard 2/5 → 2,000 tests → blob-report/2.zip
  Shard 3/5 → 2,000 tests → blob-report/3.zip
  Shard 4/5 → 2,000 tests → blob-report/4.zip
  Shard 5/5 → 2,000 tests → blob-report/5.zip
    ↓
  npx playwright merge-reports → single HTML report
    ↓
  S3 upload → presigned URL
```

## Project structure

```
qa-ai-pipeline/
├── stories/
│   └── story.md                 ← put your user story here
├── src/
│   ├── generate_tests.py        ← story → manual test JSON via Claude
│   ├── generate_playwright.py   ← manual tests → Playwright .spec.ts via Claude
│   └── upload_reports.py        ← upload report folder to S3
├── tests/
│   └── generated/               ← auto-generated Playwright specs (gitignored)
├── playwright.config.ts         ← sharding + reporter config
├── Jenkinsfile                  ← 7-stage CI/CD pipeline
├── Dockerfile.jenkins           ← Jenkins with Node + Python + Playwright
├── docker-compose.yml           ← local Jenkins setup
├── requirements.txt
├── package.json
└── .env.example
```

## Adding a new user story

1. Replace `stories/story.md` with your new story
2. Run `npm run pipeline:full`
3. New tests are generated and executed automatically

## Interview talking points

- AI-assisted test generation using Claude Sonnet via Anthropic API
- Page Object Model architecture in generated TypeScript specs
- Playwright sharding across 5 parallel processes for 10k test scale
- Jenkins declarative pipeline with parallel stage execution
- AWS S3 for persistent test artifact storage with presigned URL sharing
- Docker-containerised CI environment for reproducible builds
- Blob reporter + merge-reports for distributed test result aggregation
