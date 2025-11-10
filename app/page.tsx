'use client';

import { useMemo, useState } from 'react';
import { LoadingDots } from '../components/LoadingDots';
import type { GTMPlan, GTMAssets } from '../lib/types';

type Inputs = {
  productName: string;
  productDescription: string;
  targetCustomer: string;
  primaryProblem: string;
  differentiation: string;
  businessModel: 'SaaS' | 'Marketplace' | 'Consumer' | 'OpenSource' | 'Services' | 'Other';
  pricingNotes?: string;
  objectives: string;
  tone: 'professional' | 'friendly' | 'bold' | 'technical';
};

const defaults: Inputs = {
  productName: 'Atlas AI',
  productDescription: 'An AI assistant that automates GTM research and execution',
  targetCustomer: 'B2B SaaS founders and growth leaders',
  primaryProblem: 'fragmented GTM execution and slow learning loops',
  differentiation: 'agentic workflows and best-practice playbooks',
  businessModel: 'SaaS',
  pricingNotes: '',
  objectives: 'Validate ICP, run 10 discovery calls, 3 paying customers',
  tone: 'professional',
};

export default function HomePage() {
  const [inputs, setInputs] = useState<Inputs>(defaults);
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<GTMPlan | null>(null);
  const [assets, setAssets] = useState<GTMAssets | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canGenerate = useMemo(() => {
    return (
      inputs.productName.trim().length > 0 &&
      inputs.productDescription.trim().length > 0 &&
      inputs.targetCustomer.trim().length > 0 &&
      inputs.primaryProblem.trim().length > 0 &&
      inputs.differentiation.trim().length > 0 &&
      inputs.objectives.trim().length > 0
    );
  }, [inputs]);

  async function onGenerate() {
    setLoading(true);
    setError(null);
    setPlan(null);
    setAssets(null);
    try {
      const res = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inputs),
      });
      if (!res.ok) throw new Error('Failed to generate plan');
      const data = await res.json();
      setPlan(data.plan);
      setAssets(data.assets);
    } catch (e: any) {
      setError(e?.message || 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  async function onDownload() {
    if (!plan || !assets) return;
    const res = await fetch('/api/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inputs, plan, assets }),
    });
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gtm-pack.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }

  return (
    <main className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className="card p-5">
        <h2 className="mb-4 text-lg font-semibold">Product inputs</h2>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="label">Product name</label>
            <input className="input" value={inputs.productName} onChange={(e) => setInputs({ ...inputs, productName: e.target.value })} />
          </div>
          <div>
            <label className="label">Product description</label>
            <textarea className="input" rows={2} value={inputs.productDescription} onChange={(e) => setInputs({ ...inputs, productDescription: e.target.value })} />
          </div>
          <div>
            <label className="label">Target customer (ICP)</label>
            <input className="input" value={inputs.targetCustomer} onChange={(e) => setInputs({ ...inputs, targetCustomer: e.target.value })} />
          </div>
          <div>
            <label className="label">Primary problem you solve</label>
            <input className="input" value={inputs.primaryProblem} onChange={(e) => setInputs({ ...inputs, primaryProblem: e.target.value })} />
          </div>
          <div>
            <label className="label">Differentiation / unfair advantage</label>
            <input className="input" value={inputs.differentiation} onChange={(e) => setInputs({ ...inputs, differentiation: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Business model</label>
              <select
                className="input"
                value={inputs.businessModel}
                onChange={(e) => setInputs({ ...inputs, businessModel: e.target.value as Inputs['businessModel'] })}
              >
                <option value="SaaS">SaaS</option>
                <option value="Marketplace">Marketplace</option>
                <option value="Consumer">Consumer</option>
                <option value="OpenSource">Open source</option>
                <option value="Services">Services</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Tone</label>
              <select
                className="input"
                value={inputs.tone}
                onChange={(e) => setInputs({ ...inputs, tone: e.target.value as Inputs['tone'] })}
              >
                <option value="professional">Professional</option>
                <option value="friendly">Friendly</option>
                <option value="bold">Bold</option>
                <option value="technical">Technical</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Pricing notes (optional)</label>
            <input className="input" value={inputs.pricingNotes} onChange={(e) => setInputs({ ...inputs, pricingNotes: e.target.value })} />
          </div>
          <div>
            <label className="label">Objectives</label>
            <input className="input" value={inputs.objectives} onChange={(e) => setInputs({ ...inputs, objectives: e.target.value })} />
          </div>
        </div>

        <div className="mt-5 flex gap-3">
          <button className="btn btn-secondary" onClick={() => { setInputs(defaults); setPlan(null); setAssets(null); }}>Reset</button>
          <button className="btn btn-primary" disabled={!canGenerate || loading} onClick={onGenerate}>
            {loading ? (<><LoadingDots /> Generating...</>) : 'Generate plan'}
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </section>

      <section className="card p-5">
        <h2 className="mb-4 text-lg font-semibold">Outputs</h2>
        {!plan && !assets && <p className="text-gray-500">Fill inputs and generate to see your GTM plan and assets.</p>}
        {plan && (
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold">Positioning</h3>
              <p className="text-gray-700">{plan.positioning}</p>
            </div>
            <div>
              <h3 className="font-semibold">Messaging</h3>
              <ul className="list-disc pl-5 text-gray-700">
                {plan.messaging.map((m, i) => <li key={i}>{m}</li>)}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold">Channels</h3>
              <div className="space-y-3">
                {plan.channels.map((c, i) => (
                  <div key={i} className="rounded-lg border border-gray-200 p-3">
                    <div className="font-medium">{c.name}</div>
                    <div className="text-sm text-gray-600">Why: {c.why}</div>
                    <ul className="mt-2 list-disc pl-5 text-gray-700">
                      {c.playbook.map((p, j) => <li key={j}>{p}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-semibold">Pricing</h3>
              <p className="text-gray-700">{plan.pricing}</p>
            </div>
            <div>
              <h3 className="font-semibold">Launch checklist</h3>
              <ul className="list-disc pl-5 text-gray-700">
                {plan.launchChecklist.map((i, idx) => <li key={idx}>{i}</li>)}
              </ul>
            </div>
          </div>
        )}

        {assets && (
          <div className="mt-6 space-y-6">
            <div>
              <h3 className="font-semibold">Landing page hero</h3>
              <div className="rounded-lg border border-gray-200 p-3">
                <div className="text-xl font-bold">{assets.landingPage.hero.headline}</div>
                <div className="text-gray-700">{assets.landingPage.hero.subheadline}</div>
                <div className="mt-2"><span className="inline-block rounded bg-gray-900 px-2 py-1 text-sm text-white">{assets.landingPage.hero.cta}</span></div>
              </div>
            </div>
            <div>
              <h3 className="font-semibold">Email sequence</h3>
              <ol className="list-decimal pl-5 text-gray-700">
                {assets.emailSequence.map((e, idx) => (
                  <li key={idx} className="mb-2">
                    <div className="font-medium">{e.subject}</div>
                    <div className="text-sm text-gray-600">{e.preview}</div>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="font-semibold">Ad headlines</h3>
              <ul className="list-disc pl-5 text-gray-700">
                {assets.ads.map((a, idx) => <li key={idx}><span className="font-medium">[{a.platform}]</span> {a.headline}</li>)}
              </ul>
            </div>
            <div className="pt-2">
              <button className="btn btn-primary" onClick={onDownload}>Download GTM pack (ZIP)</button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
