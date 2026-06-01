from sentence_transformers import SentenceTransformer
from threading import Lock

class EmbeddingModel:
    _model = None
    _lock = Lock()

    @classmethod
    def load_model(cls, model_name:str = "all-MiniLM-L6-v2"):
        if cls._model is not None:
            return cls._model

        with cls._lock:
            if cls._model is None:
                cls._model = SentenceTransformer(model_name)
        return cls._model