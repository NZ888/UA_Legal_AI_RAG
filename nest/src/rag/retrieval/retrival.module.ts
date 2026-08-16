import {Module} from "@nestjs/common";
import {RetrievalService} from "./retrival.service";
import {ChunkingModule} from "../chunking/chunking.module";

@Module({
    imports: [ChunkingModule],
    providers: [RetrievalService],
    exports: [],
})
export class RetrievalModule {}