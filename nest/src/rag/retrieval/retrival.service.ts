import {Injectable} from "@nestjs/common";
import {ChunksEmbeddingService} from "../chunking/services/chunks-embedding.service";
import {PrismaService} from "../../prisma/prisma.service";

@Injectable()
export class RetrievalService {
    constructor(private chunkEmbedder: ChunksEmbeddingService, private prisma: PrismaService) {}

    async retrieval(query: string){
        const embeddingServerResponse = await this.chunkEmbedder.createEmbeddings([query]);
        const queryEmbedding = embeddingServerResponse[0].embedding;

    }

    async getChunks(userEmbedding: number[]){
        return await this.prisma.$queryRaw`
            SELECT id, documentId, publicContent, path
            FROM Chunk
            ORDER BY embedding <=> ${userEmbedding}
            LIMIT 50;
        `
    }
}