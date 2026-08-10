import { Injectable } from '@nestjs/common';


@Injectable()

export class LawNormalizationService {
  normalizeRawText(rawText: string):string{
    return rawText
      .replace(/\n{3,}/g, "\n\n")
      .replace(/\*/g, " ")
      .trim();
  }
}