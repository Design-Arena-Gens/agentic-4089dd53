import { NextRequest } from 'next/server';
import { z } from 'zod';
import { generatePlan, generateAssets } from '../../../lib/ai';
import { GTMInputs } from '../../../lib/types';

const InputSchema = z.object({
  productName: z.string().min(1),
  productDescription: z.string().min(1),
  targetCustomer: z.string().min(1),
  primaryProblem: z.string().min(1),
  differentiation: z.string().min(1),
  businessModel: z.enum(['SaaS', 'Marketplace', 'Consumer', 'OpenSource', 'Services', 'Other']),
  pricingNotes: z.string().optional(),
  objectives: z.string().min(1),
  tone: z.enum(['professional', 'friendly', 'bold', 'technical']).default('professional'),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = InputSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: parsed.error.flatten() }), { status: 400 });
  }
  const inputs = parsed.data as GTMInputs;
  const plan = await generatePlan(inputs);
  const assets = await generateAssets(inputs, plan);
  return new Response(JSON.stringify({ plan, assets }), { status: 200, headers: { 'Content-Type': 'application/json' } });
}
