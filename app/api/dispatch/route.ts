import { NextResponse } from 'next/server';
import { runMultiAgentPipeline } from '@/lib/agents';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

interface DispatchRecord {
  id: string;
  created_at: string;
  postal_code: string;
  region_name: string;
  demographic: string;
  time_window: string;
  need_description: string;
  priority_score: number;
  scheduled_slot: string;
  triage_status: string;
  coordinator_notes: string;
  orchestrator_plan: string;
  reviser_verdict: string;
}

const memoryStore: DispatchRecord[] = [
  {
    id: 'demo-1',
    created_at: new Date().toISOString(),
    postal_code: 'P3A 1C4',
    region_name: 'Northern Ontario',
    demographic: 'Seniors & Rural Families',
    time_window: 'Weekend (Sat–Sun)',
    need_description: 'Minor respiratory infections, prescription renewals, blood pressure checks',
    priority_score: 94,
    scheduled_slot: 'Sat/Sun & Weeknights • 6:00 PM – 11:00 PM (P3A 1C4 Hub)',
    triage_status: 'MOBILE_CLINIC_DISPATCH',
    coordinator_notes:
      'Postal code P3A 1C4 (Northern Ontario) shows an estimated 6.5h ER wait time and a 92/100 walk-in clinic gap.',
    orchestrator_plan:
      'Assign Mobile Unit #CA-P4 to P3A 1C4 during Weekend evenings. Priority Score: 94/100.',
    reviser_verdict:
      'VERIFIED: Schedule approved. Equity check passed for Northern Ontario; non-urgent triage confirmed safe.',
  },
];

export async function GET() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('clinic_requests')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(12);

    if (!error && data) {
      return NextResponse.json({ records: data, source: 'supabase' });
    }
  }

  return NextResponse.json({ records: memoryStore, source: 'memory' });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const postalCode = String(body.postalCode || 'M5V 2T6').trim().slice(0, 12);
    const demographic = String(body.demographic || 'Students & Young Adults').trim().slice(0, 80);
    const timeWindow = String(body.timeWindow || 'After-Hours (6 PM – 11 PM)').trim().slice(0, 80);
    const needDescription = String(
      body.needDescription || 'Fever, sore throat, minor sprain'
    ).trim().slice(0, 500);

    if (!postalCode || !needDescription) {
      return NextResponse.json({ error: 'Postal code and need description are required.' }, { status: 400 });
    }

    const trace = await runMultiAgentPipeline({
      postalCode,
      demographic,
      timeWindow,
      needDescription,
    });

    const record: Omit<DispatchRecord, 'id' | 'created_at'> = {
      postal_code: postalCode.toUpperCase(),
      region_name: trace.regionName,
      demographic,
      time_window: timeWindow,
      need_description: needDescription,
      priority_score: trace.priorityScore,
      scheduled_slot: trace.scheduledSlot,
      triage_status: trace.triageStatus,
      coordinator_notes: trace.coordinatorNotes,
      orchestrator_plan: trace.orchestratorPlan,
      reviser_verdict: trace.reviserVerdict,
    };

    let savedRecord: DispatchRecord = {
      id: `local-${Date.now()}`,
      created_at: new Date().toISOString(),
      ...record,
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('clinic_requests')
        .insert([record])
        .select()
        .single();

      if (!error && data) {
        savedRecord = data as DispatchRecord;
      }
    } else {
      memoryStore.unshift(savedRecord);
    }

    return NextResponse.json({ trace, record: savedRecord });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to run dispatch pipeline' },
      { status: 500 }
    );
  }
}
