export default function Settings({ email }) {
  const url = import.meta.env.VITE_SUPABASE_URL
  const steps = [
    ['Run supabase/store.sql', 'In the Supabase SQL Editor, after setup.sql.'],
    ['Deploy the three functions', 'create-checkout, stripe-webhook and downloads, from supabase/functions, with JWT checking off.'],
    ['Add function secrets', 'SITE_URL (your website address), STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET. Enter them in Supabase only, never in the website files.'],
    ['Add the Stripe webhook', `Endpoint: ${url}/functions/v1/stripe-webhook  Events: checkout.session.completed, checkout.session.async_payment_succeeded, charge.refunded`],
    ['Import ebooks and attach files', 'Under Ebooks. Only ebooks with a file can be bought.'],
    ['Test with Stripe test mode first', 'Use your test keys and a Stripe test card before switching to live keys.'],
  ]
  return (
    <section className="max-w-3xl">
      <h1 className="text-4xl font-bold">Settings</h1>
      <div className="card mt-6 p-6"><p className="cap">Signed in as</p><p className="mt-1">{email}</p></div>
      <div className="card mt-6 p-6">
        <h2 className="text-xl font-bold">Switching on payments</h2>
        <ol className="mt-4 list-decimal space-y-4 pl-5">
          {steps.map(([t, d]) => <li key={t}><b>{t}</b><br /><span className="break-words text-sm opacity-75">{d}</span></li>)}
        </ol>
      </div>
    </section>
  )
}
