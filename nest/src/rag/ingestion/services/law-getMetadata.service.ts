import { Injectable } from '@nestjs/common';
import { HistoryDto } from "../dto/get-document-metadata.dto";


@Injectable()
export class LawGetMetadataService {

  async createDocumentJsonMetadata(regNum: string){
    const lawJson = await this.getJsonDataByRegNum(regNum);
    return this.extractDataByJson(lawJson)
  }


  async getJsonDataByRegNum(regNum: string) {
    const data: Response = await fetch(`https://data.rada.gov.ua/laws/show/${regNum}.json`, {
      method: 'GET',
      headers: {
        "User-Agent": "OpenData"
      }
    })
    return data.json();
  }

  extractDataByJson(json: any) {
    const obj = {
      regNumber: json.nreg as string,
      title: json.nazva as string,
      officialStatusId: json.status as number,
      primaryTypeId: json.typ as number,

      typeIds: this.parsePipeIds(json.types),
      topicIds: this.parsePipeIds(json.temy),

      sourceDocid: json.dokid,
      // sourceOrgid: json.orgid,
      minOrgId: json.orgid,
      sourceOrgId: json.org ?? null,
      adoptedAt: this.parseDate(json.orgdat),

      historyEvents: this.parseHistory(json.history),
    }
    return obj
  }

  parsePipeIds(value?: number | string) {
    if(!value) return [];

    return String(value).split("|").map(v => Number(v.trim())).filter(v => !Number.isNaN(v));
  }
  parseDate(value?:number | string | null) {
    if(!value) return null;
    const str = String(value)
    return new Date(`${str.slice(0, 4)}-${str.slice(4, 6)}-${str.slice(6,8)}`)
  }
  parseHistory(value?: string): HistoryDto[] {
    if (!value) return [];

    return value.split('|').map((e) => {
      const parts = e.split(':');
      const eventDate = parts[0];
      const eventTypeId = parts[1];
      const basisRegNumbers = parts[2] ? parts[2].split(',') : [];

      return {
        eventDate: this.parseDate(eventDate),
        eventTypeId: Number(eventTypeId),
        basisRegNumbers,
      };
    }).filter((item) => item.eventDate !== null) as HistoryDto[];
  }
}