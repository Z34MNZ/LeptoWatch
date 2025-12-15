// Complete list of 80 barangays in Cagayan de Oro City
export const barangays = [
  "Agusan",
  "Baikingon",
  "Balubal",
  "Balulang",
  "Barangay 1",
  "Barangay 2",
  "Barangay 3",
  "Barangay 4",
  "Barangay 5",
  "Barangay 6",
  "Barangay 7",
  "Barangay 8",
  "Barangay 9",
  "Barangay 10",
  "Barangay 11",
  "Barangay 12",
  "Barangay 13",
  "Barangay 14",
  "Barangay 15",
  "Barangay 16",
  "Barangay 17",
  "Barangay 18",
  "Barangay 19",
  "Barangay 20",
  "Barangay 21",
  "Barangay 22",
  "Barangay 23",
  "Barangay 24",
  "Barangay 25",
  "Barangay 26",
  "Barangay 27",
  "Barangay 28",
  "Barangay 29",
  "Barangay 30",
  "Barangay 31",
  "Barangay 32",
  "Barangay 33",
  "Barangay 34",
  "Barangay 35",
  "Barangay 36",
  "Barangay 37",
  "Barangay 38",
  "Barangay 39",
  "Barangay 40",
  "Bayabas",
  "Bayanga",
  "Besigan",
  "Bonbon",
  "Bugo",
  "Bulua",
  "Camaman-an",
  "Canito-an",
  "Carmen",
  "Consolacion",
  "Cugman",
  "Dansolihon",
  "F.S. Catanico",
  "Gusa",
  "Iponan",
  "Indahag",
  "Kauswagan",
  "Lapasan",
  "Lumbia",
  "Macabalan",
  "Macasandig",
  "Mambuaya",
  "Nazareth",
  "Pagalungan",
  "Pagatpat",
  "Patag",
  "Pigsag-an",
  "Puerto",
  "Puntod",
  "San Simon",
  "Tablon",
  "Taglimao",
  "Tagpangi",
  "Tignapoloan",
  "Tuburan",
  "Tumpagon"
] as const;

export type Barangay = typeof barangays[number];

// Generate sample historical data for demonstration
export function generateSampleData(): BarangayData[] {
  const data: BarangayData[] = [];
  const startYear = 2003;
  const endYear = 2022;
  
  for (const barangay of barangays) {
    // Generate weekly data for each year
    for (let year = startYear; year <= endYear; year++) {
      for (let week = 1; week <= 52; week++) {
        // Simulate realistic patterns
        const isRainyMonth = [6, 7, 8, 9, 10, 11].includes(Math.ceil(week / 4.33));
        const baseRainfall = isRainyMonth ? 180 : 80;
        const rainfall = Math.max(0, baseRainfall + (Math.random() - 0.5) * 100);
        
        const humidity = 70 + Math.random() * 25;
        const temperature = 26 + Math.random() * 6;
        const floodEvent = rainfall > 200 && Math.random() > 0.6;
        
        // Higher cases during rainy season and after floods
        const baseCases = isRainyMonth ? 2 : 0.5;
        const floodMultiplier = floodEvent ? 3 : 1;
        const cases = Math.round(Math.max(0, (baseCases + Math.random() * 2) * floodMultiplier));
        
        // Outbreak threshold: 3+ cases in a week
        const outbreak = cases >= 3 ? 1 : 0;
        
        data.push({
          barangay,
          year,
          week,
          rainfall,
          humidity,
          temperature,
          previousWeekCases: Math.max(0, cases - Math.round(Math.random() * 2)),
          floodEvent,
          cases,
          outbreak,
        });
      }
    }
  }
  
  return data;
}

export interface BarangayData {
  barangay: string;
  year: number;
  week: number;
  rainfall: number;
  humidity: number;
  temperature: number;
  previousWeekCases: number;
  floodEvent: boolean;
  cases: number;
  outbreak: number;
}

// Feature names for the model
export const featureNames = [
  'Rainfall (mm)',
  'Humidity (%)',
  'Temperature (°C)',
  'Previous Week Cases',
  'Flood Event'
];

// Convert data to feature array
export function dataToFeatures(data: {
  rainfall: number;
  humidity: number;
  temperature: number;
  previousWeekCases: number;
  floodEvent: boolean;
}): number[] {
  return [
    data.rainfall,
    data.humidity,
    data.temperature,
    data.previousWeekCases,
    data.floodEvent ? 1 : 0
  ];
}
