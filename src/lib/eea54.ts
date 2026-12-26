// EEA54.Africa marketplace catalogue shown on this site. Source: the owner's EEA54 design export (Dec 2026).
// Sample listings carry sample: true and never a price; only owner-approved GET Auto prices are present.
export type EeaPrice = { amount: number; currency: "USD" | "NGN"; unit: string; /** ISO date, or "" when the owner gave none. */ validUntil: string };
export type EeaProduct = {
  slug: string; name: string; category: string; brand: string; supplier: string; supplierSlug: string; city: string;
  summary: string; specs: string[][]; sample: boolean; model?: string; warranty?: string; origin?: string;
  price?: EeaPrice; note?: string;
};
export type EeaCategory = { slug: string; label: string; blurb: string };
export type EeaStore = { slug: string; name: string; tagline: string; country: string; sample: boolean };

export const EEA_HELP = { phone: "+234 805 667 7770", tel: "+2348056677770", email: "energyecommerceafrica@gmail.com" };
export const EEA_SAMPLE_NOTE = "Product listings and some company profiles are samples. No partnership, endorsement or financial service is implied.";

export const EEA_CATEGORIES: EeaCategory[] = [
  { slug: "solar-batteries", label: "Solar and batteries", blurb: "Panels, inverters, batteries and mounting." },
  { slug: "vehicles", label: "Cars, trucks and fleets", blurb: "Electric and hybrid cars, CNG and LNG trucks." },
  { slug: "ev-charging", label: "EV charging", blurb: "Chargers for home, work and the road." },
  { slug: "fuel-gas", label: "Fuel, gas and lubricants", blurb: "Diesel supply and CNG conversion kits." },
  { slug: "generators", label: "Generators and backup", blurb: "Backup power for homes and businesses." },
  { slug: "meters", label: "Meters and smart control", blurb: "Prepaid and smart meters." },
];

export const EEA_PRODUCTS: EeaProduct[] = [
 {
  "slug": "shacman-x3000-6x4-2080l-cng-tractor",
  "name": "SHACMAN X3000 6×4 2080L CNG Tractor Head",
  "category": "vehicles",
  "brand": "SHACMAN",
  "supplier": "GET Auto",
  "supplierSlug": "get-auto",
  "city": "Lagos",
  "summary": "430 HP gas truck head for long haulage. 2,080 litres of CNG. SHACMAN’s example shows about 71% less on fuel than diesel.",
  "specs": [
   [
    "Vehicle",
    "SHACMAN X3000 6×4 tractor head"
   ],
   [
    "Engine",
    "Weichai WP13NG430A0, 316 kW / 430 HP, 2,000 Nm, 12.54 L"
   ],
   [
    "Gearbox",
    "FAST 12JSD200T-B, 12-speed"
   ],
   [
    "Axles",
    "MAN 9.5 t front; 16 t MAN double-reduction rear (ratio 4.266)"
   ],
   [
    "Steering / fifth wheel",
    "ZF steering; 3.5-inch reinforced fifth wheel"
   ],
   [
    "Brakes",
    "Dual-circuit air brakes + EVB exhaust brake; ABS"
   ],
   [
    "Electrics",
    "24 V, 180 Ah battery"
   ],
   [
    "Cab",
    "High-roof sleeper cab, air main seat, electric windows (no A/C)"
   ],
   [
    "Performance",
    "GCW 120 t; max speed 90 km/h; gradeability 30%"
   ],
   [
    "Gas storage",
    "8 × 260 L CNG (2,080 L)"
   ],
   [
    "Range",
    "500 km (manufacturer figure)"
   ],
   [
    "Dimensions",
    "Wheelbase 3975+1400 mm; length 7,750 mm"
   ],
   [
    "Curb mass",
    "12.5 t"
   ]
  ],
  "sample": false,
  "model": "SX42554V404T",
  "warranty": "2 years from delivery, unlimited mileage",
  "origin": "China",
  "price": {
   "amount": 72000,
   "currency": "USD",
   "unit": "each, delivered to Lagos Port, duty paid",
   "validUntil": "2027-01-08"
  },
  "note": "Range and fuel savings are the maker’s and supplier’s figures. Your written quote confirms the final price, stock and delivery."
 },
 {
  "slug": "shacman-x3000-6x4-2700l-lng-tractor",
  "name": "SHACMAN X3000 6×4 2700L LNG Tractor Head",
  "category": "vehicles",
  "brand": "SHACMAN",
  "supplier": "GET Auto",
  "supplierSlug": "get-auto",
  "city": "Lagos",
  "summary": "430 HP gas truck head for long haulage. 2,700 litres of LNG. SHACMAN’s example shows 56% less on fuel than diesel.",
  "specs": [
   [
    "Vehicle",
    "SHACMAN X3000 6×4 tractor head"
   ],
   [
    "Engine",
    "Weichai WP13NG430A0, 316 kW / 430 HP, 2,000 Nm, 12.54 L"
   ],
   [
    "Gearbox",
    "FAST 12JSD200T-B, 12-speed"
   ],
   [
    "Axles",
    "MAN 9.5 t front; 16 t MAN double-reduction rear (ratio 4.266)"
   ],
   [
    "Steering / fifth wheel",
    "ZF steering; 3.5-inch reinforced fifth wheel"
   ],
   [
    "Brakes",
    "Dual-circuit air brakes + EVB exhaust brake; ABS"
   ],
   [
    "Electrics",
    "24 V, 180 Ah battery"
   ],
   [
    "Cab",
    "High-roof sleeper cab, air main seat, electric windows (no A/C)"
   ],
   [
    "Performance",
    "GCW 120 t; max speed 90 km/h; gradeability 30%"
   ],
   [
    "Gas storage",
    "2 × 1,350 L LNG (2,700 L)"
   ],
   [
    "Range",
    "2,200 km (manufacturer figure)"
   ],
   [
    "Dimensions",
    "Wheelbase 3975+1400 mm; length 7,800 mm"
   ],
   [
    "Curb mass",
    "12.5 t"
   ]
  ],
  "sample": false,
  "model": "SX42554V404TL",
  "warranty": "2 years from delivery, unlimited mileage",
  "origin": "China",
  "price": {
   "amount": 73000,
   "currency": "USD",
   "unit": "each, delivered to Lagos Port, duty paid",
   "validUntil": "2027-01-08"
  },
  "note": "Range and fuel savings are the maker’s and supplier’s figures. Your written quote confirms the final price, stock and delivery."
 },
 {
  "slug": "shacman-x3000-6x4-3120l-cng-tractor",
  "name": "SHACMAN X3000 6×4 3120L CNG Tractor Head",
  "category": "vehicles",
  "brand": "SHACMAN",
  "supplier": "GET Auto",
  "supplierSlug": "get-auto",
  "city": "Lagos",
  "summary": "430 HP gas truck head for long haulage. 3,120 litres of CNG. SHACMAN’s example shows about 71% less on fuel than diesel.",
  "specs": [
   [
    "Vehicle",
    "SHACMAN X3000 6×4 tractor head"
   ],
   [
    "Engine",
    "Weichai WP13NG430A0, 316 kW / 430 HP, 2,000 Nm, 12.54 L"
   ],
   [
    "Gearbox",
    "FAST 12JSD200T-B, 12-speed"
   ],
   [
    "Axles",
    "MAN 9.5 t front; 16 t MAN double-reduction rear (ratio 4.266)"
   ],
   [
    "Steering / fifth wheel",
    "ZF steering; 3.5-inch reinforced fifth wheel"
   ],
   [
    "Brakes",
    "Dual-circuit air brakes + EVB exhaust brake; ABS"
   ],
   [
    "Electrics",
    "24 V, 180 Ah battery"
   ],
   [
    "Cab",
    "High-roof sleeper cab, air main seat, electric windows (no A/C)"
   ],
   [
    "Performance",
    "GCW 120 t; max speed 90 km/h; gradeability 30%"
   ],
   [
    "Gas storage",
    "3,120 L CNG"
   ],
   [
    "Range",
    "Per quotation"
   ]
  ],
  "sample": false,
  "model": "SX42554V454T",
  "warranty": "2 years from delivery, unlimited mileage",
  "origin": "China",
  "price": {
   "amount": 75000,
   "currency": "USD",
   "unit": "each, delivered to Lagos Port, duty paid",
   "validUntil": "2027-01-08"
  },
  "note": "Range and fuel savings are the maker’s and supplier’s figures. Your written quote confirms the final price, stock and delivery."
 },
 {
  "slug": "shacman-x3000-6x4-4160l-cng-tractor",
  "name": "SHACMAN X3000 6×4 4160L CNG Tractor Head",
  "category": "vehicles",
  "brand": "SHACMAN",
  "supplier": "GET Auto",
  "supplierSlug": "get-auto",
  "city": "Lagos",
  "summary": "430 HP gas truck head for long haulage. 4,160 litres of CNG. SHACMAN’s example shows about 71% less on fuel than diesel.",
  "specs": [
   [
    "Vehicle",
    "SHACMAN X3000 6×4 tractor head"
   ],
   [
    "Engine",
    "Weichai WP13NG430A0, 316 kW / 430 HP, 2,000 Nm, 12.54 L"
   ],
   [
    "Gearbox",
    "FAST 12JSD200T-B, 12-speed"
   ],
   [
    "Axles",
    "MAN 9.5 t front; 16 t MAN double-reduction rear (ratio 4.266)"
   ],
   [
    "Steering / fifth wheel",
    "ZF steering; 3.5-inch reinforced fifth wheel"
   ],
   [
    "Brakes",
    "Dual-circuit air brakes + EVB exhaust brake; ABS"
   ],
   [
    "Electrics",
    "24 V, 180 Ah battery"
   ],
   [
    "Cab",
    "High-roof sleeper cab, air main seat, electric windows (no A/C)"
   ],
   [
    "Performance",
    "GCW 120 t; max speed 90 km/h; gradeability 30%"
   ],
   [
    "Gas storage",
    "16 × 260 L CNG (4,160 L)"
   ],
   [
    "Range",
    "1,200 km (manufacturer figure)"
   ],
   [
    "Dimensions",
    "Wheelbase 4975+1400 mm; length 8,800 mm"
   ],
   [
    "Curb mass",
    "14.5 t"
   ]
  ],
  "sample": false,
  "model": "SX42554V504T",
  "warranty": "2 years from delivery, unlimited mileage",
  "origin": "China",
  "price": {
   "amount": 77000,
   "currency": "USD",
   "unit": "each, delivered to Lagos Port, duty paid",
   "validUntil": "2027-01-08"
  },
  "note": "Range and fuel savings are the maker’s and supplier’s figures. Your written quote confirms the final price, stock and delivery."
 },
 {
  "slug": "jinko-550w-solar-panel",
  "name": "Jinko 550W Solar Panel",
  "category": "solar-batteries",
  "brand": "JinkoSolar",
  "supplier": "SolarWorld NG",
  "supplierSlug": "solarworld-ng",
  "city": "Ikeja",
  "summary": "High-efficiency solar power for homes, businesses and big projects.",
  "specs": [
   [
    "Power Output",
    "550W"
   ],
   [
    "Cell Type",
    "Monocrystalline"
   ],
   [
    "Efficiency",
    "21.3%"
   ],
   [
    "Frame",
    "Anodised aluminium"
   ]
  ],
  "sample": true,
  "model": "JKM550M-72HL4",
  "warranty": "12 years product / 25 years performance",
  "origin": "China"
 },
 {
  "slug": "growatt-5kw-hybrid-inverter",
  "name": "Growatt 5kW Hybrid Inverter",
  "category": "solar-batteries",
  "brand": "Growatt",
  "supplier": "PowerPlus Energy Ltd",
  "supplierSlug": "powerplus-energy",
  "city": "Lekki",
  "summary": "Hybrid inverter. Add batteries and check it from your phone.",
  "specs": [
   [
    "Rated Power",
    "5kW"
   ],
   [
    "Battery Voltage",
    "48V"
   ],
   [
    "MPPT Trackers",
    "2"
   ],
   [
    "Monitoring",
    "Wi-Fi / App"
   ]
  ],
  "sample": true,
  "model": "SPH 5000",
  "warranty": "5 years",
  "origin": "China"
 },
 {
  "slug": "lithium-battery-10kwh",
  "name": "Lithium Battery 10kWh",
  "category": "solar-batteries",
  "brand": "GreenCell",
  "supplier": "GreenTech Ltd",
  "supplierSlug": "greentech-ltd",
  "city": "Abuja",
  "summary": "LiFePO4 battery built for 6,000 cycles. Fits a rack, with built-in protection.",
  "specs": [
   [
    "Capacity",
    "10kWh"
   ],
   [
    "Chemistry",
    "LiFePO4"
   ],
   [
    "Cycles",
    "6,000 @ 80% DoD"
   ],
   [
    "Comms",
    "CAN / RS485"
   ]
  ],
  "sample": true,
  "model": "GC-10K-51",
  "warranty": "8 years",
  "origin": "Nigeria (assembled)"
 },
 {
  "slug": "ev-charger-7kw-ac",
  "name": "EV Charger 7kW AC",
  "category": "ev-charging",
  "brand": "ChargeAfrica",
  "supplier": "ChargeAfrica",
  "supplierSlug": "chargeafrica",
  "city": "Victoria Island",
  "summary": "Wall charger for home or work. Type 2 plug, card access and load balancing.",
  "specs": [
   [
    "Output",
    "7.4kW single phase"
   ],
   [
    "Connector",
    "Type 2"
   ],
   [
    "Access",
    "RFID / App"
   ],
   [
    "IP Rating",
    "IP65"
   ]
  ],
  "sample": true,
  "model": "CA-7AC",
  "warranty": "3 years",
  "origin": "Germany"
 },
 {
  "slug": "smart-prepaid-meter-single-phase",
  "name": "Smart Prepaid Meter (Single Phase)",
  "category": "meters",
  "brand": "MeterPlus",
  "supplier": "MeterPlus Nigeria",
  "supplierSlug": "meterplus-nigeria",
  "city": "Ikeja",
  "summary": "STS prepaid meter. Easy tokens, tamper alerts.",
  "specs": [
   [
    "Standard",
    "STS Edition 2"
   ],
   [
    "Current",
    "60A"
   ],
   [
    "Comms",
    "PLC / GPRS"
   ],
   [
    "Display",
    "LCD"
   ]
  ],
  "sample": true,
  "model": "MP-1P-STS",
  "warranty": "2 years",
  "origin": "Nigeria"
 },
 {
  "slug": "cng-conversion-kit-4-cylinder",
  "name": "CNG Conversion Kit (4-Cylinder)",
  "category": "fuel-gas",
  "brand": "GasFlow",
  "supplier": "CNG Solutions Africa",
  "supplierSlug": "cng-solutions-africa",
  "city": "Abeokuta",
  "summary": "CNG kit with certified cylinder. Ask for installation.",
  "specs": [
   [
    "Type",
    "Sequential injection"
   ],
   [
    "Cylinder",
    "60L Type-1"
   ],
   [
    "Fits",
    "4-cylinder petrol engines"
   ],
   [
    "Certification",
    "ECE R110"
   ]
  ],
  "sample": true,
  "model": "GF-SEQ4",
  "warranty": "1 year",
  "origin": "Italy"
 },
 {
  "slug": "diesel-generator-40kva",
  "name": "Diesel Generator 40kVA",
  "category": "generators",
  "brand": "PowerGen",
  "supplier": "PowerPlus Energy Ltd",
  "supplierSlug": "powerplus-energy",
  "city": "Port Harcourt",
  "summary": "Quiet 40 kVA backup. Switches on by itself, with a 24-hour tank.",
  "specs": [
   [
    "Rating",
    "40kVA / 32kW"
   ],
   [
    "Engine",
    "4-cylinder water cooled"
   ],
   [
    "Enclosure",
    "Soundproof canopy"
   ],
   [
    "Control",
    "AMF / ATS ready"
   ]
  ],
  "sample": true,
  "model": "PG-40S",
  "warranty": "2 years or 2,000 hours",
  "origin": "United Kingdom"
 },
 {
  "slug": "ago-bulk-supply-per-litre",
  "name": "AGO Bulk Diesel Supply",
  "category": "fuel-gas",
  "brand": "FuelLink",
  "supplier": "FuelLink Logistics",
  "supplierSlug": "fuellink-logistics",
  "city": "Apapa",
  "summary": "Bulk diesel, metered on delivery, with a quality certificate.",
  "specs": [
   [
    "Minimum Order",
    "5,000 litres"
   ],
   [
    "Delivery",
    "24-48 hours"
   ],
   [
    "Quality",
    "Certificate of analysis"
   ],
   [
    "Coverage",
    "South West Nigeria"
   ]
  ],
  "sample": true,
  "model": "Bulk AGO",
  "warranty": "Not applicable",
  "origin": "Nigeria"
 },
 {
  "slug": "solar-mounting-rail-set",
  "name": "Solar Mounting Rail Set",
  "category": "solar-batteries",
  "brand": "MountPro",
  "supplier": "SolarWorld NG",
  "supplierSlug": "solarworld-ng",
  "city": "Ikeja",
  "summary": "Aluminium rails, clamps and hooks to hold panels on pitched roofs.",
  "specs": [
   [
    "Length",
    "4.2m rails"
   ],
   [
    "Material",
    "Anodised aluminium"
   ],
   [
    "Includes",
    "Clamps, hooks, bolts"
   ],
   [
    "Roof Type",
    "Pitched / metal"
   ]
  ],
  "sample": true,
  "model": "MP-RAIL-4M",
  "warranty": "10 years",
  "origin": "Nigeria"
 },
 {
  "slug": "tesla-model-3-electric-sedan",
  "name": "Tesla Model 3 Electric Sedan",
  "category": "vehicles",
  "brand": "Tesla",
  "supplier": "Global EV Motors",
  "supplierSlug": "global-ev-motors",
  "city": "Victoria Island",
  "summary": "Premium, fully electric saloon. Ask for import and charging help.",
  "specs": [
   [
    "Powertrain",
    "Battery electric"
   ],
   [
    "Body",
    "5-seat sedan"
   ],
   [
    "Charging",
    "AC and DC compatible"
   ],
   [
    "Steering",
    "Left-hand drive"
   ]
  ],
  "sample": true,
  "model": "Model 3",
  "warranty": "Confirmed in your quote",
  "origin": "United States"
 },
 {
  "slug": "byd-atto-3-electric-suv",
  "name": "BYD Atto 3 Electric SUV",
  "category": "vehicles",
  "brand": "BYD",
  "supplier": "Africa New Energy Autos",
  "supplierSlug": "africa-new-energy-autos",
  "city": "Lekki",
  "summary": "Five seats. Fully electric. Ask us to add a home charger.",
  "specs": [
   [
    "Powertrain",
    "Battery electric"
   ],
   [
    "Body",
    "5-seat SUV"
   ],
   [
    "Battery",
    "Blade battery platform"
   ],
   [
    "Charging",
    "AC and DC compatible"
   ]
  ],
  "sample": true,
  "model": "Atto 3",
  "warranty": "Confirmed in your quote",
  "origin": "China"
 },
 {
  "slug": "hyundai-ioniq-5-electric-crossover",
  "name": "Hyundai IONIQ 5 Electric Crossover",
  "category": "vehicles",
  "brand": "Hyundai",
  "supplier": "Continental Auto Energy",
  "supplierSlug": "continental-auto-energy",
  "city": "Central Area",
  "summary": "Bold electric crossover. Sourced to order for you.",
  "specs": [
   [
    "Powertrain",
    "Battery electric"
   ],
   [
    "Body",
    "5-seat crossover"
   ],
   [
    "Charging",
    "AC and rapid DC compatible"
   ],
   [
    "Supply",
    "Special order"
   ]
  ],
  "sample": true,
  "model": "IONIQ 5",
  "warranty": "Confirmed in your quote",
  "origin": "South Korea"
 },
 {
  "slug": "toyota-rav4-hybrid-suv",
  "name": "Toyota RAV4 Hybrid SUV",
  "category": "vehicles",
  "brand": "Toyota",
  "supplier": "EcoDrive Auto Marketplace",
  "supplierSlug": "ecodrive-auto-marketplace",
  "city": "Ikeja",
  "summary": "Hybrid SUV for family, business or fleet. No plugging in.",
  "specs": [
   [
    "Powertrain",
    "Petrol-electric hybrid"
   ],
   [
    "Body",
    "5-seat SUV"
   ],
   [
    "Charging",
    "Self-charging hybrid"
   ],
   [
    "Drive",
    "Confirmed in your quote"
   ]
  ],
  "sample": true,
  "model": "RAV4 Hybrid",
  "warranty": "Confirmed in your quote",
  "origin": "Japan"
 },
 {
  "slug": "lexus-rx-350h-hybrid",
  "name": "Lexus RX 350h Hybrid",
  "category": "vehicles",
  "brand": "Lexus",
  "supplier": "Premium Mobility Africa",
  "supplierSlug": "premium-mobility-africa",
  "city": "Ikoyi",
  "summary": "Luxury hybrid SUV. Company orders welcome.",
  "specs": [
   [
    "Powertrain",
    "Petrol-electric hybrid"
   ],
   [
    "Body",
    "Premium 5-seat SUV"
   ],
   [
    "Charging",
    "Self-charging hybrid"
   ],
   [
    "Supply",
    "Dealer and import enquiry"
   ]
  ],
  "sample": true,
  "model": "RX 350h",
  "warranty": "Confirmed in your quote",
  "origin": "Japan"
 },
 {
  "slug": "chery-q-pure-electric",
  "name": "Chery Q Pure Electric",
  "category": "vehicles",
  "brand": "Chery",
  "supplier": "Chery",
  "supplierSlug": "chery",
  "city": "Lagos",
  "summary": "Compact and fully electric. The maker claims up to 420 km on a full charge.",
  "specs": [
   [
    "Powertrain",
    "Pure electric"
   ],
   [
    "Claimed range",
    "Up to 420 km on a full charge"
   ],
   [
    "Model",
    "Chery Q"
   ],
   [
    "Availability",
    "Enquiry required"
   ]
  ],
  "sample": true,
  "model": "Q",
  "warranty": "Maker’s offer: 6-year warranty, 6 years of free servicing for all components, and a 7-day repair promise. The seller must confirm the terms and whether you qualify.",
  "origin": "China"
 },
 {
  "slug": "chery-arrizo-5-2025",
  "name": "Chery Arrizo 5 2025",
  "category": "vehicles",
  "brand": "Chery",
  "supplier": "Chery",
  "supplierSlug": "chery",
  "city": "Lagos",
  "summary": "The 2025 Arrizo 5 saloon. Ask for the engine, price and delivery date.",
  "specs": [
   [
    "Model year",
    "2025"
   ],
   [
    "Body",
    "Sedan"
   ],
   [
    "Powertrain",
    "Confirmed in your quote"
   ],
   [
    "Availability",
    "Enquiry required"
   ]
  ],
  "sample": true,
  "model": "Arrizo 5 2025",
  "warranty": "Maker’s offer: 6-year warranty, 6 years of free servicing for all components, and a 7-day repair promise. The seller must confirm the terms and whether you qualify.",
  "origin": "China"
 },
 {
  "slug": "arcfox-t1-alpha-ev",
  "name": "ARCFOX T1 Alpha EV",
  "category": "vehicles",
  "brand": "ARCFOX",
  "supplier": "GET Auto",
  "supplierSlug": "get-auto",
  "city": "Lagos",
  "summary": "Your written quote confirms the final price, stock and delivery.",
  "specs": [],
  "sample": false,
  "price": {
   "amount": 45000000,
   "currency": "NGN",
   "unit": "each, before VAT",
   "validUntil": ""
  },
  "note": "Your written quote confirms the final price, stock and delivery."
 },
 {
  "slug": "baic-x55-apex",
  "name": "BAIC X55 Apex",
  "category": "vehicles",
  "brand": "BAIC",
  "supplier": "GET Auto",
  "supplierSlug": "get-auto",
  "city": "Lagos",
  "summary": "Your written quote confirms the final price, stock and delivery.",
  "specs": [],
  "sample": false,
  "price": {
   "amount": 54000000,
   "currency": "NGN",
   "unit": "each, before VAT",
   "validUntil": ""
  },
  "note": "Your written quote confirms the final price, stock and delivery."
 }
];

export const EEA_STORES: EeaStore[] = [
 {
  "slug": "get-auto",
  "name": "GET Auto",
  "tagline": "Vehicle sales, sourcing and fleet solutions from GET Energy",
  "country": "Nigeria",
  "sample": false
 },
 {
  "slug": "solarworld-ng",
  "name": "SolarWorld NG",
  "tagline": "Complete solar systems for homes and businesses",
  "country": "Nigeria",
  "sample": true
 },
 {
  "slug": "powerplus-energy",
  "name": "PowerPlus Energy Ltd",
  "tagline": "Backup power for business",
  "country": "Nigeria",
  "sample": true
 },
 {
  "slug": "greentech-ltd",
  "name": "GreenTech Ltd",
  "tagline": "",
  "country": "Nigeria",
  "sample": true
 },
 {
  "slug": "chargeafrica",
  "name": "ChargeAfrica",
  "tagline": "Charge at home, work or on the road",
  "country": "Nigeria",
  "sample": true
 },
 {
  "slug": "meterplus-nigeria",
  "name": "MeterPlus Nigeria",
  "tagline": "Meters you can trust",
  "country": "Nigeria",
  "sample": true
 },
 {
  "slug": "cng-solutions-africa",
  "name": "CNG Solutions Africa",
  "tagline": "",
  "country": "Nigeria",
  "sample": true
 },
 {
  "slug": "fuellink-logistics",
  "name": "FuelLink Logistics",
  "tagline": "",
  "country": "Nigeria",
  "sample": true
 },
 {
  "slug": "global-ev-motors",
  "name": "Global EV Motors",
  "tagline": "",
  "country": "Nigeria",
  "sample": true
 },
 {
  "slug": "africa-new-energy-autos",
  "name": "Africa New Energy Autos",
  "tagline": "",
  "country": "Nigeria",
  "sample": true
 },
 {
  "slug": "continental-auto-energy",
  "name": "Continental Auto Energy",
  "tagline": "",
  "country": "Nigeria",
  "sample": true
 },
 {
  "slug": "ecodrive-auto-marketplace",
  "name": "EcoDrive Auto Marketplace",
  "tagline": "",
  "country": "Nigeria",
  "sample": true
 },
 {
  "slug": "premium-mobility-africa",
  "name": "Premium Mobility Africa",
  "tagline": "",
  "country": "Nigeria",
  "sample": true
 },
 {
  "slug": "chery",
  "name": "Chery",
  "tagline": "Drive a Chery",
  "country": "China",
  "sample": true
 }
];

export const eeaProduct = (slug: string) => EEA_PRODUCTS.find((p) => p.slug === slug);
export const eeaCategory = (slug: string) => EEA_CATEGORIES.find((c) => c.slug === slug);
export const eeaStore = (slug: string) => EEA_STORES.find((s) => s.slug === slug);
export const productsInCategory = (slug: string) => EEA_PRODUCTS.filter((p) => p.category === slug);
export const productsInStore = (slug: string) => EEA_PRODUCTS.filter((p) => p.supplierSlug === slug);

export function formatEeaPrice(p: EeaPrice): string {
  return (p.currency === "USD" ? "$" : "₦") + p.amount.toLocaleString("en-US");
}

/** "Valid until 8 January 2027", or "" when no date was given. */
export function priceValidity(p: EeaPrice): string {
  if (!p.validUntil) return "";
  const [y, m, d] = p.validUntil.split("-").map(Number);
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `Valid until ${d ?? ""} ${months[(m ?? 1) - 1] ?? ""} ${y ?? ""}`;
}

/** Link that carries a listing into the existing EEA54 request form. */
export function eeaQuoteHref(need: string): string {
  return "/energy-ecommerce?need=" + encodeURIComponent(need.slice(0, 120)) + "#early-access";
}
