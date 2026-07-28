import spread01 from "@/assets/scrapbook/spread-01.jpg";
import spread02 from "@/assets/scrapbook/spread-02.jpg";
import spread03 from "@/assets/scrapbook/spread-03.jpg";
import spread04 from "@/assets/scrapbook/spread-04.jpg";
import spread05 from "@/assets/scrapbook/spread-05.jpg";
import spread06 from "@/assets/scrapbook/spread-06.jpg";
import spread07 from "@/assets/scrapbook/spread-07.jpg";
import spread08 from "@/assets/scrapbook/spread-08.jpg";
import spread09 from "@/assets/scrapbook/spread-09.jpg";
import spread10 from "@/assets/scrapbook/spread-10.jpg";
import spread11 from "@/assets/scrapbook/spread-11.jpg";

export interface Spread {
  src: string;
  title: string;
}


export const SPREAD_ASPECT = "2302 / 1630";

export const spreads: Spread[] = [
  { src: spread01, title: "First 2 weeks in SF" },
  { src: spread02, title: "SFMOMA" },
  { src: spread03, title: "Point Reyes and 4th of July" },
  { src: spread04, title: "Carmel by the Sea and some food spots" },
  { src: spread05, title: "Urban Putt Golf Course and Coffee/Matcha spots" },
  { src: spread06, title: "Sierra Vista and Lands End Trails" },
  { src: spread07, title: "FIFA 2026 and Bear Creek Redwoods" },
  { src: spread08, title: "The Caltrain route, public transit and more food" },
  { src: spread09, title: "Fremont Observatory" },
  { src: spread10, title: "Eataly and SF Public Library Summer Stride" },
  { src: spread11, title: "Last Saturday in SF and even more food" },
];
