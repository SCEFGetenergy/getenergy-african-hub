type Shape = "suv" | "sedan" | "pickup";
export type VehicleBrand = { id: string; name: string; country: string; powertrains: string[]; models: string[]; body: Shape; group: "ev" | "other" };

const b = (group: "ev" | "other", id: string, name: string, country: string, powertrains: string, models: string, body: Shape): VehicleBrand =>
  ({ id, name, country, powertrains: powertrains.split(", "), models: models.split(", "), body, group });

export const VEHICLE_BRANDS: VehicleBrand[] = [
  b("ev", "byd", "BYD", "China", "EV, Plug-in hybrid", "Atto 3, Dolphin, Seal, Song Plus DM-i", "suv"),
  b("ev", "tesla", "Tesla", "USA", "EV", "Model 3, Model Y", "sedan"),
  b("ev", "toyota", "Toyota", "Japan", "Hybrid, Plug-in hybrid, EV", "Prius, Corolla Cross Hybrid, RAV4 Hybrid, bZ4X", "suv"),
  b("ev", "chery", "Chery", "China", "Hybrid, Plug-in hybrid, EV", "Tiggo 7 Pro, Tiggo 8 Pro (hybrid versions)", "suv"),
  b("ev", "hyundai", "Hyundai", "South Korea", "EV, Hybrid", "IONIQ 5, IONIQ 6, Kona Electric, Tucson Hybrid", "suv"),
  b("ev", "kia", "Kia", "South Korea", "EV, Hybrid, Plug-in hybrid", "EV6, EV9, Niro, Sportage Hybrid", "suv"),
  b("ev", "changan", "Changan", "China", "EV, Plug-in hybrid", "UNI-K iDD, Deepal S07", "suv"),
  b("ev", "volkswagen", "Volkswagen", "Germany", "EV", "ID.3, ID.4", "suv"),
  b("ev", "mercedes-benz", "Mercedes-Benz", "Germany", "EV, Plug-in hybrid", "EQA, EQB, EQE, EQS", "sedan"),
  b("ev", "lexus", "Lexus", "Japan", "Hybrid, EV", "RX Hybrid, NX Hybrid, RZ", "suv"),
  b("ev", "nissan", "Nissan", "Japan", "EV", "Leaf, Ariya", "sedan"),
  b("ev", "wuling", "Wuling", "China", "EV, Plug-in hybrid, Hybrid", "Air ev, BinguoEV, Cloud EV, Darion, Eksion, Almaz Hybrid, Mitra EV, EV50", "suv"),
  b("ev", "honda", "Honda", "Japan", "Hybrid", "CR-V Hybrid, Accord Hybrid", "sedan"),
  b("other", "toyota-other", "Toyota", "Japan", "Petrol, Diesel, CNG-ready", "Corolla, Camry, Hilux, Hiace", "sedan"),
  b("other", "honda-other", "Honda", "Japan", "Petrol, CNG-ready", "Accord, Civic, CR-V", "sedan"),
  b("other", "lexus-other", "Lexus", "Japan", "Petrol", "RX, ES, GX", "suv"),
  b("other", "mercedes-other", "Mercedes-Benz", "Germany", "Petrol, Diesel", "C-Class, E-Class, GLE, Sprinter", "sedan"),
  b("other", "ford", "Ford", "USA", "Petrol, Diesel, CNG-ready", "Ranger, Explorer, Transit", "pickup"),
  b("other", "peugeot", "Peugeot", "France", "Petrol, Diesel, CNG-ready", "301, 3008, Partner", "sedan"),
  b("other", "hyundai-other", "Hyundai", "South Korea", "Petrol, CNG-ready", "Elantra, Tucson, Santa Fe", "suv"),
  b("other", "kia-other", "Kia", "South Korea", "Petrol, CNG-ready", "Rio, Cerato, Sportage", "sedan"),
  b("other", "mitsubishi", "Mitsubishi", "Japan", "Petrol, Diesel", "L200, Pajero Sport", "pickup"),
  b("other", "isuzu", "Isuzu", "Japan", "Diesel", "D-Max, NPR trucks", "pickup"),
  b("other", "innoson-ivm", "Innoson (IVM)", "Nigeria", "Petrol, Diesel", "IVM G5, IVM Fox", "suv"),
  b("other", "wuling-other", "Wuling", "China", "Petrol", "Alvez, Confero S, Formo S, Rongguang", "suv"),
  b("other", "nissan-other", "Nissan", "Japan", "Petrol, Diesel", "Almera, Navara, Patrol", "pickup"),
];

