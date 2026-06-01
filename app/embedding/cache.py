import os #file handling
import hashlib #create unique keys
import pickle #store python objects(vectors)

CACHE_DIR = "embedding/cache_store"
os.makedirs(CACHE_DIR,exist_ok=True)


def _get_cache_path(text:str)->str:
    key = hashlib.md5(text.encode("utf-8")).hexdigest()
    return os.path.join(CACHE_DIR,f"{key}.pkl")

def load_from_cache(text:str):
    path = _get_cache_path(text)
    if os.path.exists(path):
        with open(path,"rb") as f: #opens file in binary mode "wb"-> write binary
            return pickle.load(f) # converts file -> python object
        
    return None

def save_to_cache(text:str,embedding):
    path = _get_cache_path(text)
    with open(path,"wb") as f:
        pickle.dump(embedding,f) #saves vector to disk