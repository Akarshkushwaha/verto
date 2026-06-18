import os
from typing import List, Dict, Any
from groq import Groq
import json

class GroqService:
    def __init__(self):
        # API key should be in GROQ_API_KEY env var
        self.client = Groq()
        self.model = "llama-3.1-8b-instant"

    async def generate_summary(self, check_results: List[Dict[str, Any]], pr_info: Dict[str, str]) -> Dict[str, Any]:
        """
        Takes the structured check results and generates a go/no-go summary and a confidence score.
        """
        prompt = f"""
You are Verto, a deployment readiness analyzer. Analyze the following check results for a pull request and determine if it's safe to deploy.

PR Info:
{json.dumps(pr_info, indent=2)}

Check Results:
{json.dumps(check_results, indent=2)}

Provide a JSON response with the following format:
{{
    "confidence_score": <number between 0 and 100>,
    "status": "<SAFE | CAUTION | DANGER>",
    "summary_text": "<A concise, human-readable summary of the findings and recommendation>"
}}

Rules:
- If any check returned "danger", status MUST be "DANGER" and score <= 40.
- If checks returned "caution", status should be "CAUTION" and score 41-75.
- If all checks are "safe", status should be "SAFE" and score 76-100.
"""

        try:
            chat_completion = self.client.chat.completions.create(
                messages=[
                    {
                        "role": "system",
                        "content": "You are a specialized deployment analyst that outputs ONLY valid JSON."
                    },
                    {
                        "role": "user",
                        "content": prompt,
                    }
                ],
                model=self.model,
                temperature=0.1,
                response_format={"type": "json_object"}
            )
            
            result_str = chat_completion.choices[0].message.content
            return json.loads(result_str)
        except Exception as e:
            # Fallback in case of error
            print(f"Failed to generate summary: {str(e)}")
            return {
                "confidence_score": 0,
                "status": "ERROR",
                "summary_text": "AI summary generation failed. Please check the raw check results."
            }

    async def agentic_fix_code(self, original_code: str, issue_description: str) -> str:
        """
        Takes the original file code and an issue description (e.g. N+1 query),
        and returns ONLY the optimized rewritten code for the affected section, or the whole file if necessary.
        """
        prompt = f"""
You are an expert AI software engineer. Your task is to fix an issue in the following code.
Issue Description: {issue_description}

Original Code:
```python
{original_code}
```

Provide the fixed code. IMPORTANT:
- Return ONLY the exact code that should replace the original code. Do not include markdown formatting like ```python, do not include explanations or pleasantries.
- Just the raw code.
- If the file is large, return the entire file with the fix applied so it can be cleanly replaced, OR just the relevant modified function. (Prefer returning the full file to avoid replacement mismatch).
"""

        try:
            chat_completion = self.client.chat.completions.create(
                messages=[
                    {
                        "role": "user",
                        "content": prompt,
                    }
                ],
                model=self.model,
                temperature=0.1
            )
            
            result_str = chat_completion.choices[0].message.content.strip()
            if result_str.startswith("```python"):
                result_str = result_str[9:]
            if result_str.startswith("```"):
                result_str = result_str[3:]
            if result_str.endswith("```"):
                result_str = result_str[:-3]
                
            return result_str.strip()
        except Exception as e:
            print(f"Agentic code fix failed: {e}")
            return ""
