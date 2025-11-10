import { NextRequest } from 'next/server';
import JSZip from 'jszip';

export async function POST(req: NextRequest) {
  const { inputs, plan, assets } = await req.json();

  const zip = new JSZip();

  // README
  const readme = `# ${inputs.productName} ? GTM Pack\n\n` +
`This ZIP contains a generated go-to-market plan and launch-ready assets.\n\n` +
`- Positioning and messaging\n` +
`- Channel plan\n` +
`- Pricing notes\n` +
`- Launch checklist\n` +
`- Landing page copy\n` +
`- Email sequence\n` +
`- Ad copy\n` +
`- Social posts\n`;
  zip.file('README.md', readme);

  // Plan
  zip.file('plan/positioning.txt', plan.positioning);
  zip.file('plan/messaging.txt', (plan.messaging || []).map((m: string) => `- ${m}`).join('\n'));
  zip.file('plan/channels.md', `# Channels\n\n${plan.channels.map((c: any) => `## ${c.name}\nWhy: ${c.why}\n\nPlaybook:\n${c.playbook.map((p: string) => `- ${p}`).join('\n')}`).join('\n\n')}`);
  zip.file('plan/pricing.txt', plan.pricing);
  zip.file('plan/launch-checklist.md', (plan.launchChecklist || []).map((i: string) => `- [ ] ${i}`).join('\n'));

  // Landing page copy
  const lp = assets.landingPage;
  const lpMd = `# Landing Page Copy\n\n## Hero\n- Headline: ${lp.hero.headline}\n- Subheadline: ${lp.hero.subheadline}\n- CTA: ${lp.hero.cta}\n\n## Sections\n${lp.sections.map((s: any) => `### ${s.title}\n${s.body.map((b: string) => `- ${b}`).join('\n')}`).join('\n\n')}\n\n## FAQ\n${lp.faq.map((f: any) => `- Q: ${f.q}\n  A: ${f.a}`).join('\n')}`;
  zip.file('assets/landing-page.md', lpMd);

  // Email sequence
  const emails = (assets.emailSequence || []).map((e: any, idx: number) => `# Email ${idx + 1}\nSubject: ${e.subject}\nPreview: ${e.preview}\n\n${e.body.join('\n\n')}`);
  zip.file('assets/email-sequence.md', emails.join('\n\n---\n\n'));

  // Ads
  const adsMd = (assets.ads || []).map((a: any) => `## ${a.platform}\n- Headline: ${a.headline}\n- Body: ${a.body}\n- CTA: ${a.cta}`).join('\n\n');
  zip.file('assets/ads.md', `# Ads\n\n${adsMd}`);

  // Socials
  const socialsMd = (assets.socials || []).map((s: any) => `- ${s.platform}: ${s.post}`).join('\n');
  zip.file('assets/social-posts.md', `# Social Posts\n\n${socialsMd}`);

  const blob = await zip.generateAsync({ type: 'nodebuffer' });
  return new Response(blob, {
    status: 200,
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="gtm-pack.zip"',
    },
  });
}
