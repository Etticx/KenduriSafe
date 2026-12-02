'use client';
import { useState } from 'react';
import { useProto, Bar, Foot, Field, Icon, Row, Steps, Working, Money, fmtDay } from './ui';
import { catererById, CATERERS, rm } from './data';
import { total } from './reducer';

// digital booking agreement: menu, pax, price, delivery time, venue, payment schedule and cancellation policy
export function Agreement() {
  const [s, d, go, t] = useProto();
  const p = s.params.id ? s.params : { id: 'mak-long', pkg: 'b', pax: 500, date: '2027-03-14' };
  const c = catererById(p.id) || CATERERS[0], k = c.packages.find(x => x.id === p.pkg) || c.packages[0];
  const [time, setTime] = useState('11:00'), [venue, setVenue] = useState(''), [agree, setAgree] = useState(false);
  const [tried, setTried] = useState(false), [sending, setSending] = useState(false);
  const sum = p.pax * k.price, ok = agree && venue.trim();
  const send = () => {
    if (!ok) return setTried(true);
    d({ type: 'book', catererId: c.id, pkg: k.id, price: k.price, pax: p.pax, date: p.date, venue: `${venue.trim()}, ${time}` });
    setSending(true);
  };
  if (sending) return (
    <>
      <Bar title={t('Booking agreement')} back={false} />
      <div className="body"><Working label={t('Sending to {name}', { name: c.name })} ms={1400} done={() => go('checkout', { kind: 'deposit' })} /></div>
    </>
  );
  return (
    <>
      <Bar title={t('Booking agreement')} />
      <div className="body">
        <Steps n={1} of={2} label={t('Agree')} />
        <h1 className="t-title" style={{ marginTop: 14 }}>{t('Everything in writing, before any money moves.')}</h1>

        <p className="label mono">{t('What you’re booking')}</p>
        <div className="card">
          <Row k={t('Caterer')} v={c.name} />
          <Row k={t('Package')} v={k.name} />
          <Row k={t('Date')} v={fmtDay(p.date, s.lang)} />
          <Row k={t('Guests')} v={`${p.pax} pax`} />
          <Row k={t('Price')} v={`${rm(k.price)} / pax`} />
          <Row k={t('Total')} v={<b className="big-num">{rm(sum)}</b>} />
        </div>
        <p className="menu-line">{k.menu.join(' · ')}</p>

        <Field label={t('Food delivered by')}><select value={time} onChange={e => setTime(e.target.value)}>{['10:00', '11:00', '12:00', '18:00'].map(x => <option key={x}>{x}</option>)}</select></Field>
        <Field label={t('Venue address')} error={tried && !venue.trim() ? t('Enter where the food should be delivered.') : ''}>
          <input value={venue} onChange={e => setVenue(e.target.value)} placeholder={t('e.g. Dewan Seri Melati, Seksyen 7, Shah Alam')} />
        </Field>

        <p className="label mono">{t('How you pay')}</p>
        <ol className="sched">
          <li><b>{t('{amt} now', { amt: rm(sum / 2) })}</b><span>{t('50% deposit, held by Curlec. Not paid to the caterer.')}</span></li>
          <li><b>{t('{amt} by 14 days before', { amt: rm(sum / 2) })}</b><span>{t('Headcount locks the same day. 100% is then secured.')}</span></li>
          <li><b>{t('Released in stages')}</b><span>{t('Ingredient receipts first, 80% when you confirm the food arrived, the last 20% after 48 hours.')}</span></li>
        </ol>

        <p className="label mono">{t('If you cancel')}</p>
        <div className="card cancel-t">
          <Row k={t('More than 30 days before')} v={t('Receipts or {p}', { p: '10%' })} />
          <Row k={t('14 to 30 days before')} v={t('Receipts or {p}', { p: '30%' })} />
          <Row k={t('Less than 14 days before')} v={t('Receipts or {p}', { p: '50%' })} />
        </div>
        <p className="field-hint">{t('The caterer keeps whichever is higher: ingredient receipts already uploaded, or the fee.')}</p>

        <label className={tried && !agree ? 'agree bad' : 'agree'}>
          <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} />
          <span>{t('I agree to this booking agreement. {name} confirms it when they accept.', { name: c.name })}</span>
        </label>
      </div>
      <Foot><button className="btn btn-primary btn-block mono" onClick={send}>{t('Agree and send')} &rarr;</button></Foot>
    </>
  );
}
Agreement.title = 'Host: booking agreement';

// mock payment sheet in the style of a payment gateway checkout (no real payment)
export function Checkout() {
  const [s, d, , t] = useProto();
  const b = s.booking;
  const [method, setMethod] = useState('fpx'), [bank, setBank] = useState('Maybank2u'), [stage, setStage] = useState('pick');
  const [paidNow, setPaidNow] = useState(0); // what this payment was, before the booking totals change
  if (!b) return <><Bar title={t('Payment')} /><div className="body"><p className="t-sub">{t('Make a booking first.')}</p></div></>;
  const c = catererById(b.catererId), deposit = s.params.kind !== 'balance';
  const due = deposit ? (b.paid ? 0 : total(b) / 2) : total(b) - b.paid;
  const amount = stage === 'done' ? paidNow : due;
  const methods = [['fpx', t('FPX online banking')], ['duitnow', 'DuitNow QR'], ['card', t('Debit / credit card')]];
  if (stage === 'pick' && due <= 0) return (
    <><Bar title={t('Payment')} /><div className="body"><p className="t-sub">{t('Nothing to pay right now.')} {deposit ? t('Your deposit is already paid.') : t('Your booking is fully paid.')}</p>
      <button className="btn btn-ghost mono" style={{ marginTop: 16 }} onClick={() => d({ type: 'jump', screen: 'tracker' })}>{t('View my booking')}</button></div></>
  );
  if (stage === 'paying') return (
    <><Bar title={t('Payment')} back={false} /><div className="body"><Working label={t('Processing with Curlec (mock)')} ms={1700} done={() => { d({ type: 'pay', amount: due }); setPaidNow(due); setStage('done'); }} /></div></>
  );
  if (stage === 'done') return (
    <>
      <Bar title={t('Payment')} back={false} />
      <div className="body paid">
        <span className="paid-mark"><Icon name="lock" size={30} /></span>
        <p className="mono label">{t('Payment received')}</p>
        <h1 className="t-title"><Money value={amount} /> <span className="b">{t('held by Curlec.')}</span></h1>
        <p className="t-sub">{deposit
          ? t('Not paid to {name} yet. It is released only against their ingredient receipts and, later, the delivery you confirm.', { name: c.name })
          : t('100% of your booking is now secured. The caterer can start cooking with confidence.')}</p>
        <div className="card receipt rv">
          <Row k={t('Booking')} v={`${c.name}, ${b.pax} pax`} />
          <Row k={t('Paid now')} v={rm(amount)} />
          <Row k={t('Paid so far')} v={t('{a} of {b}', { a: rm(b.paid), b: rm(total(b)) })} />
          <Row k={t('Method')} v={method === 'fpx' ? `FPX · ${bank}` : methods.find(m => m[0] === method)[1]} />
        </div>
      </div>
      <Foot><button className="btn btn-primary btn-block mono" onClick={() => d({ type: 'jump', screen: 'tracker' })}>{t('View my booking')} &rarr;</button></Foot>
    </>
  );
  return (
    <>
      <Bar title={t('Payment')} />
      <div className="body">
        {deposit && <Steps n={2} of={2} label={t('Pay deposit')} />}
        {deposit && <p className="accepted rv"><Icon name="check" size={16} /> {t('{name} accepted your booking. Pay the deposit within 3 days to lock the date.', { name: c.name })}</p>}
        <div className="pay-sheet rv">
          <p className="mono pay-by">{t('Payment by Razorpay Curlec · mock')}</p>
          <p className="pay-amt"><Money value={amount} /></p>
          <p className="muted pay-what">{deposit ? t('50% deposit') : t('Remaining 50%')} &middot; {c.name}, {b.pax} pax</p>
          <fieldset className="methods">
            <legend className="mono field-label">{t('Pay with')}</legend>
            {methods.map(([id, label]) => (
              <label key={id} className={method === id ? 'method on' : 'method'}>
                <input type="radio" name="method" checked={method === id} onChange={() => setMethod(id)} /> {label}
              </label>
            ))}
          </fieldset>
          {method === 'fpx' && <Field label={t('Bank')}><select value={bank} onChange={e => setBank(e.target.value)}>{['Maybank2u', 'CIMB Clicks', 'Bank Islam', 'RHB Now', 'Public Bank'].map(x => <option key={x}>{x}</option>)}</select></Field>}
        </div>
        <p className="safe-note"><Icon name="shield" size={16} /> {t('SecureKenduri never holds your money. Curlec, a regulated Malaysian payment gateway, holds it and releases each stage only when the booking milestone is met.')}</p>
      </div>
      <Foot><button className="btn btn-primary btn-block mono" onClick={() => setStage('paying')}>{t('Pay {amt}', { amt: rm(amount) })} &rarr;</button></Foot>
    </>
  );
}
Checkout.title = 'Host: payment';
