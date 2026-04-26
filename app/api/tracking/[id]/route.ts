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

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = await readData();
  const entry = data.find((item: any) => item.id === id);

  if (!entry) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(entry);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { location } = await request.json();
  const data = await readData();
  const index = data.findIndex((item: any) => item.id === id);

  if (index === -1) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  data[index].location = location;
  data[index].status = "active";
  data[index].updatedAt = new Date().toISOString();

  await writeData(data);

  return NextResponse.json(data[index]);
}
