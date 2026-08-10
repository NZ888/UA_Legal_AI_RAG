from fastapi import FastAPI
from FlagEmbedding import BGEM3FlagModel
from pydantic import BaseModel
import time 
from fastapi.middleware.cors import CORSMiddleware
import torch

app = FastAPI(debug=True)

origins = [
    "http://localhost:3001",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,       
    allow_credentials=True,     
    allow_methods=["*"],         
    allow_headers=["*"],         
)

model = BGEM3FlagModel(
    "BAAI/bge-m3",
    use_fp16=True,
    device="cuda"
)
print("CUDA:", torch.cuda.is_available())
print("GPU:", torch.cuda.get_device_name(0))
print("Allocated:", torch.cuda.memory_allocated() / 1024**2, "MB")

class BatchRequest(BaseModel):
    texts: list[str]

@app.post("/embed")
def embed(request: BatchRequest):
    start_time = time.perf_counter()

    result = model.encode(request.texts)

    end_time = time.perf_counter()

    execution_time = end_time - start_time

    token_counts = [
        len(
            model.tokenizer(
                text,
                return_attention_mask=False,
                return_token_type_ids=False,
            )["input_ids"]
        )
        for text in request.texts
    ]

    return [
        {
            "embedding": embedding.tolist(),
            "tokensCount": tokens_count,
            "time": execution_time,
        }
        for embedding, tokens_count
        in zip(result["dense_vecs"], token_counts)
    ]