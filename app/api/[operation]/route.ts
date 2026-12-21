import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { EMPTY_TAX_FORM } from '../../../src/lib/sampleData';
import { applyOptimisationScenario, compareTaxRegimes } from '../../../src/lib/taxEngine';
import { generateAdvisorReply } from '../../../src/server/advisor';
import { reportStore } from '../../../src/server/reports';
import type { OptimisationAdjustments, SavedReport, TaxFormState } from '../../../src/types/tax';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
type Context = { params: Promise<{ operation: string }> };

function reply(data: unknown) {
  return NextResponse.json({ data, isSimulated: true, source: 'local_backend' });
}
function bad(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}
function isForm(value: unknown): value is TaxFormState {
  if (!value || typeof value !== 'object') return false;
  const form = value as Record<string, unknown>;
  for (const [section, template] of Object.entries(EMPTY_TAX_FORM)) {
    const data = form[section] as Record<string, unknown> | undefined;
    if (!data || typeof data !== 'object') return false;
    for (const [key, example] of Object.entries(template)) {
      if (typeof data[key] !== typeof example) return false;
      if (typeof example === 'number' && !Number.isFinite(data[key])) return false;
    }
  }
  const profile = (value as TaxFormState).profile;
  return profile.financialYear === 'FY 2025-26' && profile.assessmentYear === 'AY 2026-27'
    && ['below_60', '60_to_79', '80_plus'].includes(profile.ageBracket)
    && ['resident', 'non_resident'].includes(profile.residentialStatus)
    && ['salaried', 'self_employed', 'retired', 'other'].includes(profile.employmentType);
}

export async function GET(_request: Request, context: Context) {
  const { operation } = await context.params;
  if (operation !== 'reports') return NextResponse.json({error: 'Not found'}, {status: 404});
  try { return reply(await reportStore.list()); }
  catch { return NextResponse.json({error: 'Could not load reports'}, {status: 500}); }
}

export async function POST(request: Request, context: Context) {
  const { operation } = await context.params;
  if (!['calculate', 'optimise', 'advisor', 'reports'].includes(operation)) {
    return NextResponse.json({error: 'Not found'}, {status: 404});
  }
  try {
    const body = await request.json();
    if (!body || !isForm(body.form)) return bad('A complete FY 2025-26 form is required.');
    const form: TaxFormState = body.form;
    const result = compareTaxRegimes(form);
    if (operation === 'calculate') return reply(result);
    if (operation === 'optimise') {
      const adjustments = body.adjustments as OptimisationAdjustments | undefined;
      const keys: (keyof OptimisationAdjustments)[] = ['additional80C', 'additional80CCD1B',
        'additional80DSelf', 'additional80DParents', 'additionalEmployerNps', 'additionalRentPaid'];
      if (!adjustments || keys.some(key => !Number.isFinite(adjustments[key]) || adjustments[key] < 0)) {
        return bad('Valid scenario adjustments are required.');
      }
      const updatedForm = applyOptimisationScenario(form, adjustments);
      return reply({ updatedForm, result: compareTaxRegimes(updatedForm) });
    }
    if (operation === 'advisor') {
      if (typeof body.question !== 'string' || !body.question.trim()) return bad('A question is required.');
      return reply(generateAdvisorReply(body.question.trim(), form, result).data);
    }
    if (body.title !== undefined && typeof body.title !== 'string') return bad('Invalid report title.');
    if (body.notes !== undefined && typeof body.notes !== 'string') return bad('Invalid report notes.');
    const report: SavedReport = {
      id: randomUUID(), title: body.title?.trim() || 'Tax Comparison — ' + result.financialYear,
      financialYear: result.financialYear, assessmentYear: result.assessmentYear,
      createdAt: new Date().toISOString(), isIllustrativeDemo: result.isDemoCalculation,
      formSnapshot: form, resultSnapshot: result, notes: body.notes?.trim(),
    };
    return reply(await reportStore.add(report));
  } catch (error) {
    if (error instanceof SyntaxError) return bad('Invalid JSON.');
    return NextResponse.json({error: 'Could not complete request'}, {status: 500});
  }
}

export async function DELETE(request: Request, context: Context) {
  const { operation } = await context.params;
  const id = new URL(request.url).searchParams.get('id');
  if (operation !== 'reports' || !id) return bad('A report ID is required.');
  try { return reply(await reportStore.remove(id)); }
  catch { return NextResponse.json({error: 'Could not remove report'}, {status: 500}); }
}
