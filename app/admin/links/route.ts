import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const links = await prisma.link.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(links);
}
