const apiUrl = process.env.API_BASE_URL || "http://localhost:8000";

const tickets = [
  {
    title: "Double charged for subscription",
    description:
      "I was charged twice for my Pro plan this month. This is unacceptable and I need an immediate refund for the duplicate charge. If this isn’t resolved today I’ll cancel.",
  },
  {
    title: "Invoice missing VAT number",
    description:
      "Could you update my invoice to include our VAT number? We need it for accounting. The payment is correct otherwise.",
  },
  {
    title: "Change billing email",
    description:
      "Please update the billing email on my account to finance@example.com. No rush, just want future invoices sent there.",
  },
  {
    title: "App crashes on login",
    description:
      "Since the last update, the app crashes every time I try to log in on iOS 17. We can’t access any data and it’s blocking our team’s work.",
  },
  {
    title: "Notifications delayed",
    description:
      "Push notifications are arriving 15–20 minutes late. It started this week. Everything else seems fine.",
  },
  {
    title: "Button alignment issue",
    description:
      "The “Save” button is slightly misaligned on the settings page in Chrome. Not critical but looks off.",
  },
  {
    title: "Need bulk export ASAP",
    description:
      "We urgently need a bulk export feature for compliance reporting. Manually exporting each record is too slow.",
  },
  {
    title: "Dark mode",
    description:
      "It would be great to have a dark mode. Many of our team members work late and asked for this.",
  },
  {
    title: "Custom dashboard widgets",
    description:
      "Would love customizable widgets on the dashboard to show KPIs. Not urgent.",
  },
  {
    title: "Can’t find past invoices",
    description:
      "I might be missing something, but I can’t locate invoices older than 3 months. Where are they stored?",
  },
];

const run = async () => {
  let created = 0;
  for (const ticket of tickets) {
    const res = await fetch(`${apiUrl}/tickets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ticket),
    });
    if (res.ok) {
      created += 1;
    } else {
      const text = await res.text();
      console.error(`Failed to create ticket: ${res.status} ${text}`);
    }
  }
  console.log(`Created ${created}/${tickets.length} tickets.`);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
