/** Frozen morning-queue ticket fixtures — do not hard-code derived totals. */

export const OWNERS = ['Unassigned', 'Imani', 'Theo', 'Marta']
export const STATUSES = ['Open', 'Investigating', 'Waiting', 'Resolved']
export const PRIORITIES = ['Urgent', 'High', 'Medium', 'Low']

export const CHART_LABELS = ['09', '10', '11', '12', '13', '14']
export const CHART_VALUES = [3, 2, 1, 1, 0, 1]

const LONG_DESCRIPTION = [
  'Customer reports that workspace exports for accounts with more than 40,000 objects consistently stall at approximately 92 percent completion.',
  'The job remains in a running state for several hours, never transitions to failed, and leaves no actionable error in the activity log.',
  'Reproduction has been confirmed on enterprise tier workspaces in eu-west and us-east after the 12 July maintenance window.',
  'Secondary symptoms include elevated memory pressure on the export worker pool, delayed cleanup of temporary object storage keys,',
  'and support agents being unable to manually bail the job without engineering intervention. Finance and legal stakeholders are blocked',
  'from quarterly archival packages that feeding partner integrations. Prior workarounds (splitting by project, disabling attachments,',
  'and re-running overnight) no longer complete successfully. The customer has escalated through their success manager and requested',
  'a first-response commitment that protects their Monday external filing deadline. Engineering suspects a regression in the chunked',
  'zipper introduced last sprint when streaming compression was enabled by default for large bundles. Logs show the final multipart',
  'upload part never acknowledging receiver-side CRC validation. Because this description is intentionally longer than nine hundred',
  'characters it also exercises detail-pane scrolling, focus retention under constrained viewport height, and tidy wrapping of dense',
  'support prose without clipping primary actions. Additional context: retry count is currently three, last operator note references',
  'ticket PB-0991 from the previous quarter with a similar stall signature that was resolved by raising the worker ephemeral disk quota.',
].join(' ')

const LONG_TAG = 'enterprise-regional-compliance-archive-export'

const LONG_ACTIVITY = [
  '09:12 · System · Ticket opened from in-app reporter; severity auto-tagged Urgent from export failure classification.',
  '09:18 · Marta · Acknowledged in #support-ops; requested worker pool metrics from platform on-call.',
  '09:31 · Platform bot · Export worker prod-eu-3 CPU 91%, ephemeral disk 96% utilised during failing runs.',
  '09:44 · Imani · Compared against PB-0991; disk quota workaround may not apply — CRC mismatch on final multipart part.',
  '10:02 · Theo · Customer success confirmed Monday external filing deadline; asked for temporary manual export path.',
  '10:15 · System · SLA clock annotated; first-response window tight because of Urgent priority and enterprise tier.',
  '10:22 · Marta · Drafted interim guidance: split by project folder and disable attachment streaming — customer already tried both.',
  '10:38 · Imani · Escalated to export-owning squad with reproduction workspace ID and failing job correlation keys.',
  '10:51 · Platform bot · Secondary region us-east shows identical stall ratio on workspaces above 35k objects.',
  '11:05 · Theo · Handoff candidate for morning queue: needs owner with export pipeline access and legal-comms awareness.',
  'This activity trail is deliberately long so the detail surface must scroll while owner, status, and handoff controls remain reachable.',
].join('\n')

export function createInitialTickets() {
  return [
    {
      id: 'PB-1048',
      subject: 'Exports stall at 92% for large workspaces',
      priority: 'Urgent',
      status: 'Open',
      owner: 'Unassigned',
      slaHours: 0.7,
      tags: ['exports', 'enterprise', LONG_TAG],
      customer: 'Helios Analytics',
      impact:
        'Enterprise archival exports fail near completion, blocking legal filing and partner data handoff for a flagship workspace.',
      description: LONG_DESCRIPTION,
      reported: 'Tue 14 Jul · 08:41',
      firstResponseTarget: 'Tue 14 Jul · 09:25',
      activity: [
        '08:41 · System · Ticket created from customer reporter.',
        '08:55 · System · Priority raised to Urgent via enterprise export classifier.',
        LONG_ACTIVITY,
      ],
    },
    {
      id: 'PB-1047',
      subject: 'SSO redirect loops after domain update',
      priority: 'High',
      status: 'Investigating',
      owner: 'Imani',
      slaHours: 1.4,
      tags: ['auth', 'sso'],
      customer: 'Northwind Labs',
      impact: 'Admins cannot complete SSO login after changing the corporate email domain; new hires blocked at start of day.',
      description:
        'After updating the verified domain from northwind-labs.io to northwind.com, OIDC login enters a redirect loop between the IdP and the callback URL. Clearing cookies temporarily helps some users. SAML metadata was re-uploaded twice without change.',
      reported: 'Tue 14 Jul · 07:55',
      firstResponseTarget: 'Tue 14 Jul · 09:20',
      activity: [
        '07:55 · System · Ticket opened by workspace admin.',
        '08:20 · Imani · Reproduced redirect loop with staging IdP clone.',
        '08:48 · Imani · Suspect stale ACS URL cached on IdP side; waiting on customer IdP admin.',
      ],
    },
    {
      id: 'PB-1046',
      subject: 'Invoice PDF shows previous billing address',
      priority: 'High',
      status: 'Waiting',
      owner: 'Theo',
      slaHours: 2.2,
      tags: ['billing', 'pdf'],
      customer: 'Fieldstone Retail',
      impact: 'Finance cannot send corrected invoices to their auditor; address change from last week is not reflected on PDFs.',
      description:
        'Billing address was updated in workspace settings on 7 July. UI shows the new address, but generated invoice PDFs still print the prior street and postal code. Affects invoices INV-2201 through INV-2214.',
      reported: 'Mon 13 Jul · 16:10',
      firstResponseTarget: 'Tue 14 Jul · 10:10',
      activity: [
        '16:10 · System · Ticket created from billing portal.',
        '17:02 · Theo · Confirmed PDF renderer reads billing_address_snapshot, not live profile.',
        '09:05 · Theo · Waiting on customer to confirm whether historical invoices should regenerate.',
      ],
    },
    {
      id: 'PB-1045',
      subject: 'Webhook deliveries delayed in ap-southeast',
      priority: 'Medium',
      status: 'Open',
      owner: 'Marta',
      slaHours: 3.8,
      tags: ['webhooks', 'region'],
      customer: 'Coral Systems',
      impact: 'Downstream automation in ap-southeast receives events 15–40 minutes late during peak hours.',
      description:
        'Webhook endpoint health checks remain green, but delivery latency for project.updated and comment.created spiked after 11 July. Only ap-southeast-1 is affected; us and eu look nominal.',
      reported: 'Tue 14 Jul · 06:30',
      firstResponseTarget: 'Tue 14 Jul · 12:00',
      activity: [
        '06:30 · System · Ticket opened via status integration.',
        '07:10 · Marta · Correlated with queue depth on regional dispatcher.',
      ],
    },
    {
      id: 'PB-1044',
      subject: 'Viewer role can see disabled export action',
      priority: 'Medium',
      status: 'Investigating',
      owner: 'Imani',
      slaHours: 4.5,
      tags: ['permissions', 'ui'],
      customer: 'Brightline Municipal',
      impact: 'Viewers are confused by a visible but disabled Export control; no data leak confirmed.',
      description:
        'On the reports page, users with Viewer role still see the Export button in a disabled state. Product intent is to hide the control entirely. No successful export has been performed by viewers.',
      reported: 'Mon 13 Jul · 14:22',
      firstResponseTarget: 'Tue 14 Jul · 14:00',
      activity: [
        '14:22 · System · Ticket created from in-app feedback.',
        '15:40 · Imani · Reproduced on staging; feature flag still rendering shell.',
      ],
    },
    {
      id: 'PB-1043',
      subject: 'CSV import rejects valid UTF-8 headers',
      priority: 'Medium',
      status: 'Waiting',
      owner: 'Unassigned',
      slaHours: 5.1,
      tags: ['import', 'csv'],
      customer: 'Parcelpath Logistics',
      impact: 'Onboarding imports fail for European customers using accented column headers.',
      description:
        'CSV files with UTF-8 BOM and headers such as "Référence" and "Quantité" are rejected as unknown columns even though the mapping UI accepts them interactively. ASCII-only headers import cleanly.',
      reported: 'Mon 13 Jul · 11:05',
      firstResponseTarget: 'Tue 14 Jul · 15:00',
      activity: [
        '11:05 · System · Ticket opened.',
        '12:30 · System · Auto-note: awaiting owner assignment from morning triage.',
      ],
    },
    {
      id: 'PB-1042',
      subject: 'Mobile navigation overlaps help launcher',
      priority: 'Low',
      status: 'Open',
      owner: 'Theo',
      slaHours: 7.0,
      tags: ['mobile', 'ui'],
      customer: 'Kite Studio',
      impact: 'On smaller phones the help launcher sits under the sticky nav, making it hard to open support.',
      description:
        'iOS Safari at 390px width shows the floating help control partially covered by the bottom navigation safe-area. Android Chrome at similar widths is less severe but still awkward.',
      reported: 'Sun 12 Jul · 19:40',
      firstResponseTarget: 'Tue 14 Jul · 18:00',
      activity: ['19:40 · System · Ticket created from mobile feedback widget.'],
    },
    {
      id: 'PB-1041',
      subject: 'Clarify retention wording in settings',
      priority: 'Low',
      status: 'Resolved',
      owner: 'Marta',
      slaHours: 12.0,
      tags: ['content', 'settings'],
      customer: 'Open Notebook',
      impact: 'Customers misread retention as deletion; copy update requested for clarity.',
      description:
        'Settings → Data retention described archives as “removed after 30 days”. Customers interpret removed as hard delete. Legal approved softer wording: “archived and unavailable in the active workspace after 30 days”.',
      reported: 'Fri 10 Jul · 10:15',
      firstResponseTarget: 'Mon 13 Jul · 10:15',
      activity: [
        '10:15 · System · Ticket opened.',
        'Mon 13 Jul · 09:20 · Marta · Copy updated and verified on production.',
        'Mon 13 Jul · 09:22 · Marta · Marked Resolved.',
      ],
    },
  ]
}

export function cloneTickets(tickets) {
  return tickets.map((t) => ({
    ...t,
    tags: [...t.tags],
    activity: [...t.activity],
  }))
}
