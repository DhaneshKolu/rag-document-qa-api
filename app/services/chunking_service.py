from langchain_text_splitters import RecursiveCharacterTextSplitter


def _build_splitter(target_tokens: int = 400, overlap_ratio: float = 0.15):
    # Approximate 1 token ~= 4 characters for English-like text.
    chunk_size = max(1200, target_tokens * 4)
    chunk_overlap = int(chunk_size * overlap_ratio)
    return RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n\n", "\n", ".", " ", ""],
    )

def chunk_text(text, target_tokens: int = 400, overlap_ratio: float = 0.15):
    """
    Split text into roughly 300-500 token chunks with small overlap.
    
    Args:
        text: The text to split
        
    Returns:
        List of text chunks
    """
    splitter = _build_splitter(target_tokens=target_tokens, overlap_ratio=overlap_ratio)
    chunks = splitter.split_text(text)
    return chunks

def basic_chunk(text, size=500, overlap=50):
    """Legacy function - use chunk_text() instead"""
    chunks = []
    for i in range(0, len(text), size - overlap):
        chunks.append(text[i:i+size])
    return chunks