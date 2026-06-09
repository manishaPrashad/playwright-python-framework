import requests
import json
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
MODEL = os.getenv("OLLAMA_MODEL", "llama2")


def generate_playwright_tests(manual_tests: dict) -> str:
    print(f"Calling Ollama API ({MODEL}) to generate Playwright test code...")

    test_cases_json = json.dumps(manual_tests["test_cases"], indent=2)
    feature = manual_tests["feature"]

    prompt = f"""You are a senior SDET. Convert these manual test cases into production-grade Playwright TypeScript tests.

FEATURE: {feature}
MANUAL TEST CASES:
{test_cases_json}

Rules:
- Use Playwright test with TypeScript
- Use Page Object Model — create a LoginPage class at the top of the file
- Each test maps to one test case ID in the title e.g. [TC001]
- Use data-driven approach with test.each for similar tests
- Include proper assertions with expect
- Add meaningful test descriptions
- Use beforeEach for navigation
- Handle both UI assertions and API response validation where relevant
- Use realistic selectors (role, label, placeholder based — no fragile CSS)
- Target URL: https://demo.playwright.dev/todomvc

Return ONLY the TypeScript code. No explanation. No markdown fences."""

    response = requests.post(
        f"{OLLAMA_BASE_URL}/api/generate",
        json={
            "model": MODEL,
            "prompt": prompt,
            "stream": False,
            "temperature": 0.3,
        },
        timeout=300  # 5 minute timeout for local model
    )

    response.raise_for_status()
    playwright_code = response.json()["response"].strip()

    # Strip markdown fences if model adds them
    if playwright_code.startswith("```"):
        lines = playwright_code.split("\n")
        playwright_code = "\n".join(lines[1:-1])
    playwright_code = playwright_code.strip()

    output_path = Path("tests/generated/login.spec.ts")
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(playwright_code)

    print(f"✓ Playwright spec saved to tests/generated/login.spec.ts")
    return playwright_code


if __name__ == "__main__":
    manual_tests = json.loads(Path("tests/manual_tests.json").read_text())
    generate_playwright_tests(manual_tests)