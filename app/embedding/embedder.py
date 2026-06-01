from typing import List
from app.embedding.model import EmbeddingModel
from app.embedding.cache import load_from_cache,save_to_cache

class Embedder:
    def __init__(self,model_name:str = "all-MiniLM-L6-v2"):
        self.model = EmbeddingModel.load_model(model_name)

    def embed_text(self,text:str):
        cached = load_from_cache(text)
        if cached is not None:
            return cached
        
        embedding = self.model.encode(text)# does tokenization-> pass through transformer -> extract embedding vector
        save_to_cache(text,embedding)
        return embedding
    
    def embed_batch(self,texts:List[str],batch_size:int=32):
        embeddings = [] #final results
        uncached_texts = [] #compute these
        uncached_indices = [] #track positions

        for i,text in enumerate(texts):
            cached = load_from_cache(text)
            if cached is not None:
                embeddings.append(cached)
            else:
                embeddings.append(None)
                uncached_texts.append(text)
                uncached_indices.append(i)
        if uncached_texts:
            new_embeddings = self.model.encode(
                uncached_texts,
                batch_size=batch_size,
                show_progress_bar=True
            )
            for idx,emb in zip(uncached_indices,new_embeddings):
                embeddings[idx] = emb
                save_to_cache(texts[idx],emb)
            
        return embeddings
