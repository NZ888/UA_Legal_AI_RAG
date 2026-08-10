import { Injectable } from '@nestjs/common';
import axios from "axios";
import * as cheerio from "cheerio";
import { chromium } from "playwright-extra";
import StealthPlugin from 'puppeteer-extra-plugin-stealth'
import { RawLawObj } from '../types/law.types';

@Injectable()
export class LawSourceService {
  async getLawPage(regNumber: string) {
    const res = await axios.get(`https://zakon.rada.gov.ua/laws/show/${regNumber}`);
    return res.config.url;
  }
  async parseLawText(regNumber: string): Promise<RawLawObj> {
    chromium.use(StealthPlugin());

    const browser = await chromium.launch({
      headless: true,
    });

    try {
      const context = await browser.newContext({
        userAgent:
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        viewport: {
          width: 1400,
          height: 900,
        },
        javaScriptEnabled: true,
        locale: "uk-UA",
      });

      const page = await context.newPage();

      await page.addInitScript(() => {
        Object.defineProperty(navigator, "webdriver", {
          get: () => false,
        });
      });

      const lawUrl = await this.getLawPage(regNumber);

      if (!lawUrl) {
        throw new Error("Could not parse law page");
      }

      await page.goto(lawUrl, {
        waitUntil: "networkidle",
      });

      const html = await page.evaluate(() => document.documentElement.outerHTML);
      const $ = cheerio.load(html);

      // const titleOfLaw = $('meta[property="og:title"]').attr("content")?.trim();
      // const descriptionOfLaw = $('meta[property="og:description"]').attr("content")?.trim();
      const rawText = $("#article").text().trim();

      if (!rawText) {
        throw new Error(`Law text not found for regNumber: ${regNumber}`);
      }

      return {
        // lawTitle: titleOfLaw ?? "Untitled law",
        lawRawText: rawText,
        regNumber,
        // description: descriptionOfLaw ?? "",
        url: lawUrl
      };
    } finally {
      await browser.close();
    }
  }
}
