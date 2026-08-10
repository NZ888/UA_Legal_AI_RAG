CREATE TABLE IF NOT EXISTS public.chunk_embeddings (
                                                       chunk_id BIGINT PRIMARY KEY REFERENCES public."Chunk"(id) ON DELETE CASCADE,
    embedding vector(1536) NOT NULL
    );

CREATE INDEX IF NOT EXISTS chunk_embeddings_ivfflat
    ON public.chunk_embeddings USING ivfflat (embedding vector_cosine_ops)
    WITH (lists = 100);