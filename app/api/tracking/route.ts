import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const DATA_PATH = path.join(process.cwd(), "data", "tracking.json");

async function readData() {
  try {
    const content = await fs.readFile(DATA_PATH, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    return [];
  }
}

async function writeData(data: any) {
  await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2));
}

export async function GET() {
  const data = await readData();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const { name, from } = await request.json();
  const data = await readData();

  // Generate unique 4 digit number
  let trackingId: string;
  do {
    trackingId = Math.floor(1000 + Math.random() * 9000).toString();
  } while (data.find((item: any) => item.id === trackingId));

  const newEntry = {
    id: trackingId,
    name,
    from,
    location: null,
    status: "pending",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  data.push(newEntry);
  await writeData(data);

  return NextResponse.json(newEntry);
}
