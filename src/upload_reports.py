import boto3
import os
import sys
from datetime import datetime
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

s3 = boto3.client(
    "s3",
    region_name=os.getenv("AWS_REGION", "eu-west-2"),
    aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY")
)

BUCKET = os.getenv("S3_BUCKET", "manisha-qa-reports-2026")


def upload_report(run_id: str = None):
    if not run_id:
        run_id = datetime.now().strftime("%Y-%m-%d-%H%M")

    report_dir = Path("playwright-report")
    results_dir = Path("test-results")

    if not report_dir.exists():
        print("No playwright-report/ found. Did tests run?")
        return None

    print(f"Uploading report for run: {run_id}")

    uploaded = 0

    # Upload full HTML report folder
    for file in report_dir.rglob("*"):
        if file.is_file():
            key = f"runs/{run_id}/playwright-report/{file.relative_to(report_dir)}"
            s3.upload_file(str(file), BUCKET, key)
            uploaded += 1
            print(f"  Uploaded: {key}")

    # Upload JSON results if they exist
    if results_dir.exists():
        for file in results_dir.rglob("*.json"):
            key = f"runs/{run_id}/results/{file.name}"
            s3.upload_file(str(file), BUCKET, key)
            uploaded += 1
            print(f"  Uploaded: {key}")

    # Upload manual test cases JSON
    manual_tests = Path("tests/manual_tests.json")
    if manual_tests.exists():
        s3.upload_file(str(manual_tests), BUCKET, f"runs/{run_id}/manual_tests.json")
        uploaded += 1

    print(f"\nUploaded {uploaded} files to s3://{BUCKET}/runs/{run_id}/")

    # Generate presigned URL for the report index (7 days = 604800 seconds)
    url = s3.generate_presigned_url(
        "get_object",
        Params={
            "Bucket": BUCKET,
            "Key": f"runs/{run_id}/playwright-report/index.html"
        },
        ExpiresIn=604800
    )

    print("\n" + "=" * 60)
    print("PLAYWRIGHT REPORT URL (valid 7 days):")
    print(url)
    print("=" * 60 + "\n")

    # Save URL to file so Jenkins pipeline can read and display it
    Path("report-url.txt").write_text(url)
    return url


if __name__ == "__main__":
    run_id = sys.argv[1] if len(sys.argv) > 1 else None
    upload_report(run_id)
