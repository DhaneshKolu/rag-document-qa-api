# test_rag.py
import os
import sys

# Allow running this file directly: python app/test.py
PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if PROJECT_ROOT not in sys.path:
	sys.path.insert(0, PROJECT_ROOT)

from app.pipelines.rag_pipeline import answer_query

query = "What is pgvector?"

response = answer_query(query)

print("\nAnswer:\n", response["answer"])