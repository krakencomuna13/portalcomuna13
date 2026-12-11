import { NextResponse } from 'next/server';
import { calculateSplit } from '@/lib/finanzas/splitEngine';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { amount } = body as { amount: number };
    if (typeof amount !== 'number') {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }
    const split = calculateSplit(amount);
    return NextResponse.json(split);
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
