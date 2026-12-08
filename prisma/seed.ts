import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000);

const seedItems = [
  {
    type: "FOUND",
    title: "Casio FX-991EX Scientific Calculator",
    category: "Electronics",
    location: "Lecture Hall 3",
    description:
      "Black Casio ClassWiz calculator left on the third-row desk after the 10 AM Applied Mechanics lecture. Has a small blue sticker on the back cover.",
    contactInfo: "Room 214, Block B",
    photoUrl: null,
    status: "ACTIVE",
    createdAt: hoursAgo(2),
  },
  {
    type: "LOST",
    title: "Student ID Card (Rohan Verma)",
    category: "ID Cards & Wallets",
    location: "Near Gate 2",
    description:
      "B.Tech Computer Science student ID card on a navy blue campus lanyard. Dropped somewhere between the Gate 2 security booth and the shuttle stop.",
    contactInfo: "+91 98765 43210",
    photoUrl: null,
    status: "ACTIVE",
    createdAt: hoursAgo(4),
  },
  {
    type: "FOUND",
    title: "AirPods Pro Charging Case",
    category: "Electronics",
    location: "Main Cafeteria",
    description:
      "White wireless charging case (case only, no earbuds inside) found under a corner table near the coffee counter.",
    contactInfo: "@kiran.hostelC / Room C-108",
    photoUrl: null,
    status: "ACTIVE",
    createdAt: hoursAgo(6),
  },
  {
    type: "LOST",
    title: "Black Compact Umbrella",
    category: "Other",
    location: "Lab 4 (CS Block)",
    description:
      "Matte black automatic folding umbrella with a wooden handle. Left hooked on the coat rack beside Workstation 18.",
    contactInfo: "+91 91234 56789",
    photoUrl: null,
    status: "ACTIVE",
    createdAt: hoursAgo(11),
  },
  {
    type: "FOUND",
    title: "Blue Hydro Flask 32oz",
    category: "Bottles & Accessories",
    location: "Basketball Court Bleachers",
    description:
      "Cobalt blue insulated water bottle with a black straw lid and a few laptop stickers near the base.",
    contactInfo: "Room 305, Block A",
    photoUrl: null,
    status: "ACTIVE",
    createdAt: hoursAgo(19),
  },
  {
    type: "LOST",
    title: "Operating Systems Textbook & Notes",
    category: "Books & Notes",
    location: "Library 2nd Floor",
    description:
      "Silberschatz Dinosaur book (10th ed.) bundled with a green spiral notebook containing handwritten exam prep notes.",
    contactInfo: "@sneha_cs25 / Girls Hostel 204",
    photoUrl: null,
    status: "ACTIVE",
    createdAt: hoursAgo(28),
  },
  {
    type: "FOUND",
    title: "Dell 65W USB-C Charger",
    category: "Electronics",
    location: "Seminar Room 102",
    description:
      "Original Dell 65W Type-C power adapter left plugged into the wall socket near the projector podium.",
    contactInfo: "+91 99887 76655",
    photoUrl: null,
    status: "ACTIVE",
    createdAt: hoursAgo(40),
  },
  {
    type: "LOST",
    title: "Brown Leather Cardholder Wallet",
    category: "ID Cards & Wallets",
    location: "Student Activity Center",
    description:
      "Slim brown leather wallet containing metro card and mess coupon booklet. Returned safely via the SAC front desk!",
    contactInfo: "Room 112, Block A",
    photoUrl: null,
    status: "RESOLVED",
    createdAt: hoursAgo(65),
  },
];

async function main() {
  await prisma.item.deleteMany();

  for (const item of seedItems) {
    await prisma.item.create({ data: item });
  }

  console.log(`Seeded ${seedItems.length} campus lost & found items.`);
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
