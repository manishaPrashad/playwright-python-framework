pipeline {
    agent any

    environment {
        GEMINI_API_KEY        = credentials('gemini-api-key')
        AWS_ACCESS_KEY_ID    = credentials('aws-access-key-id')
        AWS_SECRET_ACCESS_KEY = credentials('aws-secret-access-key')
        AWS_REGION           = 'eu-west-2'
        S3_BUCKET            = 'manisha-qa-reports-2026'
        RUN_ID               = "${env.BUILD_NUMBER}-${new Date().format('yyyy-MM-dd-HHmm')}"
    }

    stages {

        // ── Stage 1: Install all dependencies ──────────────────────────
        stage('Setup') {
            steps {
                echo "Installing Node and Python dependencies..."
                sh 'npm ci'
                sh 'pip3 install -r requirements.txt --break-system-packages'
                sh 'npx playwright install --with-deps chromium'
            }
        }

        // ── Stage 2: Read user story → Claude API → manual test JSON ───
        stage('Generate Manual Tests') {
            steps {
                echo "Calling Claude API to generate manual tests from story..."
                sh 'python3 src/generate_tests.py'
                archiveArtifacts artifacts: 'tests/manual_tests.json',
                                 allowEmptyArchive: false
            }
        }

        // ── Stage 3: Manual test JSON → Playwright .spec.ts ────────────
        stage('Generate Playwright Tests') {
            steps {
                echo "Converting manual tests to Playwright TypeScript specs..."
                sh 'python3 src/generate_playwright.py'
                archiveArtifacts artifacts: 'tests/generated/**/*.ts',
                                 allowEmptyArchive: false
            }
        }

        // ── Stage 4: Run 5 shards in parallel ──────────────────────────
        stage('Run Tests — Parallel Shards') {
            parallel {
                stage('Shard 1 / 5') {
                    steps {
                        sh 'npx playwright test --shard=1/5'
                    }
                }
                stage('Shard 2 / 5') {
                    steps {
                        sh 'npx playwright test --shard=2/5'
                    }
                }
                stage('Shard 3 / 5') {
                    steps {
                        sh 'npx playwright test --shard=3/5'
                    }
                }
                stage('Shard 4 / 5') {
                    steps {
                        sh 'npx playwright test --shard=4/5'
                    }
                }
                stage('Shard 5 / 5') {
                    steps {
                        sh 'npx playwright test --shard=5/5'
                    }
                }
            }
        }

        // ── Stage 5: Merge per-shard blob reports into one HTML report ──
        stage('Merge Reports') {
            steps {
                echo "Merging shard blob reports into a single HTML report..."
                sh 'npx playwright merge-reports --reporter html ./blob-report'
            }
        }

        // ── Stage 6: Upload report + artifacts to S3 ───────────────────
        stage('Upload to S3') {
            steps {
                echo "Uploading report to S3 bucket: ${S3_BUCKET}..."
                sh "python3 src/upload_reports.py ${RUN_ID}"

                script {
                    def reportUrl = readFile('report-url.txt').trim()
                    echo "Report URL: ${reportUrl}"
                    // Attach URL to the build summary in Jenkins UI
                    currentBuild.description = "<a href='${reportUrl}'>View Report</a>"
                }
            }
        }
    }

    // ── Post actions ────────────────────────────────────────────────────
    post {
        always {
            echo "Pipeline finished. Run ID: ${RUN_ID}"
            // Archive the merged HTML report inside Jenkins too
            archiveArtifacts artifacts: 'playwright-report/**',
                             allowEmptyArchive: true
            archiveArtifacts artifacts: 'tests/manual_tests.json',
                             allowEmptyArchive: true
        }
        success {
            echo "All tests passed. Report is live in S3."
        }
        failure {
            echo "Pipeline failed. Check the S3 report for failure screenshots and traces."
        }
    }
}
