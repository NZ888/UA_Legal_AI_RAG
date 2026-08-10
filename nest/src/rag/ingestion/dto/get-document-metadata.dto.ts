import {
  IsArray,
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsString,
  ValidateNested,
} from "class-validator";
import {Type} from "class-transformer"
export class GetDocumentMetadataDto {
  @IsNotEmpty()
  @IsString()
  regNumber: string;
  @IsNotEmpty()
  @IsString()
  title: string
  @IsNotEmpty()
  @IsNumber()
  officialStatusId: number | null;
  @IsNumber()
  primaryTypeId: number | null;
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(()=> HistoryDto)
  @IsArray()
  historyEvents: HistoryDto[]
  @IsArray()
  typeIds: number[]
  @IsArray()
  topicIds: number[]
  @IsNumber()
  sourceDocid: number | null;
  // @IsNumber()
  // minOrgId: number | null;
}
export class HistoryDto{
  @Type(()=> Date)
  @IsDate()
  eventDate: Date
  @IsNumber()
  eventTypeId: number
  @IsArray()
  basisRegNumbers: string[];
}