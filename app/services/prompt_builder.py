def prompt_builder(context: str, question: str) -> str:
    return f"""
You are a precise question-answering assistant.

Rules:
- Answer only from the provided context. Do not invent or add information not present in the context.
- If the context contains the answer, return the exact text (verbatim) from the context.
- When the answer is a named entity (e.g., project names, people, places), list the entity exactly as it appears in the context and wrap it in double quotes.
- For each named entity you list, include the exact supporting excerpt from the context under a SOURCES section. Provide the SOURCE header that appears before the excerpt.
- If the context does not contain the answer, respond with precisely: "I don't know." (without additional commentary).
- Keep the answer short and factual. After the short answer, include a SOURCES section with 1-3 exact excerpts that support the answer.

Context:
{context}

Question:
{question}

Answer:
"""