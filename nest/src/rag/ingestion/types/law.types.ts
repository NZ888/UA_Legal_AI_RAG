import { GetDocumentMetadataDto } from '../dto/get-document-metadata.dto';

export interface RawLawObj{
  lawRawText: string
  regNumber: string,
  url: string
}

export interface LawObj{
  lawNormalizedText: string
  regNumber: string
  url: string
}

export interface ParseLawDocument {
  regNumber: string
  title: string
  normalizedText: string
  sourceUrl: string
  documentHash: string
  jurisdiction: TJurisdiction
  language: TLanguages
  docType: TDocumentType
  description: string
}

type SaveLawInput = {
  metadata: GetDocumentMetadataDto,
  normalizedText: string,
  documentHash: string,
  sourceUrl: string,
}

type TLanguages = "uk" | "pl" | "en";
type TJurisdiction = "UA" | "PL" | "EU" ;
export type TDocumentType = "law" | "code"| "constitution"| "court_decision"| "regulation"| "legal_article"| "treaty" ;