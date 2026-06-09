import requests
import json
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
MODEL = os.getenv("OLLAMA_MODEL", "llama2")


def read_story(story_path: str) -> str:
    return Path(story_path).read_text()


def generate_manual_tests(story: str) -> dict:
    print(f"Calling Ollama API ({MODEL}) to generate manual test cases...")
    print("(This runs locally on your laptop — no internet/quotas needed)")

    prompt = f"""You are a senior QA engineer. Read this user story and generate comprehensive manual test cases.

USER STORY:
{story}

Generate test cases in this exact JSON format:
{{
  "feature": "feature name",
  "test_cases": [
    {{
      "id": "TC001",
      "title": "test case title",
      "priority": "High|Medium|Low",
      "type": "Positive|Negative|Edge",
      "preconditions": ["list of preconditions"],
      "steps": ["step 1", "step 2"],
      "expected_result": "what should happen",
      "test_data": {{"field": "value"}}
    }}
  ]
}}

Return ONLY valid JSON. No markdown. No explanation. No code fences."""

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
    response_text = response.json()["response"].strip()

    # Strip markdown fences if model adds them
    if response_text.startswith("```"):
        response_text = response_text.split("```")[1]
        if response_text.startswith("json"):
            response_text = response_text[4:]
    response_text = response_text.strip()

    test_cases = json.loads(response_text)

    output_path = Path("tests/manual_tests.json")
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(test_cases, indent=2))

    print(f"✓ Generated {len(test_cases['test_cases'])} manual test cases")
    print(f"✓ Saved to tests/manual_tests.json")
    return test_cases


if __name__ == "__main__":
    story = read_story("stories/story.md")
    tests = generate_manual_tests(story)
    for tc in tests["test_cases"]:
        print(f"  {tc['id']}: {tc['title']} [{tc['priority']}]")