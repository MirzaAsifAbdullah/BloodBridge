export type Donor = {
  _id: string;
  name: string;
  email?: string;
  image?: string;
  bloodGroup?: string;
  division?: string;
  district?: string;
  upazila?: string;
  phone?: string;
};

export const DIVISIONS = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
] as const;

// Districts grouped by division, used to work out a donor's division when
// older donor profiles only have a district saved.
const DISTRICT_DIVISIONS: Record<string, string[]> = {
  Dhaka: [
    "Dhaka",
    "Faridpur",
    "Gazipur",
    "Gopalganj",
    "Kishoreganj",
    "Madaripur",
    "Manikganj",
    "Munshiganj",
    "Narayanganj",
    "Narsingdi",
    "Rajbari",
    "Shariatpur",
    "Tangail",
  ],
  Chattogram: [
    "Chattogram",
    "Chittagong",
    "Bandarban",
    "Brahmanbaria",
    "Chandpur",
    "Cox's Bazar",
    "Coxs Bazar",
    "Cumilla",
    "Comilla",
    "Feni",
    "Khagrachhari",
    "Lakshmipur",
    "Noakhali",
    "Rangamati",
  ],
  Rajshahi: [
    "Rajshahi",
    "Bogura",
    "Bogra",
    "Chapainawabganj",
    "Chapai Nawabganj",
    "Joypurhat",
    "Naogaon",
    "Natore",
    "Pabna",
    "Sirajganj",
  ],
  Khulna: [
    "Khulna",
    "Bagerhat",
    "Chuadanga",
    "Jashore",
    "Jessore",
    "Jhenaidah",
    "Kushtia",
    "Magura",
    "Meherpur",
    "Narail",
    "Satkhira",
  ],
  Barishal: [
    "Barishal",
    "Barisal",
    "Barguna",
    "Bhola",
    "Jhalokati",
    "Jhalokathi",
    "Patuakhali",
    "Pirojpur",
  ],
  Sylhet: ["Sylhet", "Habiganj", "Moulvibazar", "Maulvibazar", "Sunamganj"],
  Rangpur: [
    "Rangpur",
    "Dinajpur",
    "Gaibandha",
    "Kurigram",
    "Lalmonirhat",
    "Nilphamari",
    "Panchagarh",
    "Thakurgaon",
  ],
  Mymensingh: ["Mymensingh", "Jamalpur", "Netrokona", "Sherpur"],
};

const districtToDivision: Record<string, string> = {};

for (const [division, districts] of Object.entries(DISTRICT_DIVISIONS)) {
  for (const district of districts) {
    districtToDivision[district.trim().toLowerCase()] = division;
  }
}

export const getDivisionForDistrict = (district?: string) => {
  if (!district) return "";
  return districtToDivision[district.trim().toLowerCase()] || "";
};

export const getDonorDivision = (
  donor: Pick<Donor, "division" | "district">
) => {
  const explicitDivision = (donor.division || "").trim();

  if (explicitDivision) {
    const matched = DIVISIONS.find(
      (division) =>
        division.toLowerCase() === explicitDivision.toLowerCase()
    );
    return matched || explicitDivision;
  }

  return getDivisionForDistrict(donor.district);
};
