import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
    ArticleChunk,
    ArticleParagraphChunk,
    ArticlePartChunk,
    ChunkResult,
    EmbeddingServerResponse
} from "../types/types";
@Injectable()
export class ChunksEmbeddingService {
    private readonly batchSize: number = 16
    constructor(){
    }

    async embedChunks(chunkResult: ChunkResult): Promise<ChunkResult> {
        const targets = this.collectEmbeddingTargets(chunkResult);

        console.log(`Embedding targets: ${targets.length}`);

        for (let i = 0; i < targets.length; i += this.batchSize) {
            const batch = targets.slice(i, i + this.batchSize);

            console.log(
                `Starting batch ${Math.floor(i / this.batchSize) + 1}, size: ${batch.length}`,
            );

            const texts = batch.map(chunk => chunk.embeddingText);

            console.log("Sending request to Python...");

            const embeddings = await this.createEmbeddings(texts);

            console.log("Python response received");

            batch.forEach((chunk, index) => {
                chunk.embedding = embeddings[index].embedding;
                chunk.tokensCount = embeddings[index].tokensCount;
            });

            console.log("Batch completed");
        }

        return chunkResult;
    }

    private collectEmbeddingTargets(chunkResult: ChunkResult): (ArticleChunk | ArticlePartChunk | ArticleParagraphChunk)[] {

        const targets: (
            | ArticleChunk
            | ArticlePartChunk
            | ArticleParagraphChunk
            )[] = [];

        for (const article of chunkResult.articles) {
            targets.push(article);

            if (article.subchunks) {
                targets.push(...article.subchunks);
            }
        }

        return targets;
    }

    private async createEmbeddings(texts: string[]): Promise<EmbeddingServerResponse[]> {


        const data = await fetch("http://127.0.0.1:8000/embed", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                texts: texts,
            }),
        });

        if (!data.ok) {
            const error = await data.text();

            console.error("Embedding server error:", {
                status: data.status,
                body: error,
            });

            throw new Error(
                `Embedding server returned ${data.status}: ${error}`
            );
        }

        const embeddingInfo = await data.json() as EmbeddingServerResponse[];
        return embeddingInfo
    }
}

