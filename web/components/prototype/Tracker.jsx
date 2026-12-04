'use client';
import { useEffect, useState } from 'react';
import DitherArt from '@/components/DitherArt';
import { useProto, Bar, Foot, Field, Icon, MoneyBar } from './ui';
import { catererById, rm, STATUS, REASONS } from './data';
import { total } from './reducer';

const PHOTOS = [['/assets/buffet.jpg', '11:42'], ['/assets/rendang.jpg', '11:44'], ['/assets/beriyani.jpg', '11:47']];

export function Tracker() {
  const [s, d, go, t] = useProto();
  const b = s.booking;
  const [party, setParty] = useState(false);
  useEffect(() => { if (party) { const id = setTimeout(() => setParty(false), 2800); return () => clearTimeout(id); } }, [party]);
  if (!b) return (
    <><Bar title={t('My booking')} /><div className="body"><h1 className="t-title">{t('No booking yet.')}</h1><p className="t-sub">{t('Find a verified caterer to start one.')}</p>
      <button className="btn btn-primary mono" style={{ marginTop: 20 }} onClick={() => go('search')}>{t('Find a caterer')}</button></div></>
  );
  const c = catererById(b.catererId), sum = total(b), paidUp = b.paid >= sum;
  const st = (done, now) => (done ? 'done' : now ? 'now' : '');
  // local dates only: going through toISOString() would shift a day back in Malaysia (UTC+8)
  const day = (minus = 0) => { const x = new Date(b.date + 'T00:00'); x.setDate(x.getDate() - minus); return x.toLocaleDateString(s.lang === 'ms' ? 'ms-MY' : 'en-MY', { day: 'numeric', month: 'short' }); };
  return (
    <>
      <Bar title={t('My booking')} right={<button className="icon-btn" onClick={() => go('search')} aria-label={t('Home')}><Icon name="home" /></button>} />
      <div className="body">
        <div className="trk-head">
          <span className={`chip mono st-${b.status}`}>{t(STATUS[b.status])}</span>
          <h1 className="t-title">{c.name}</h1>
          <p className="t-sub">{day()} &middot; {b.pax} pax &middot; {rm(sum)}</p>
        </div>

        <div className="card rv"><MoneyBar total={sum} paid={b.paid} released={b.released} /></div>

        {b.status === 'dispute' && (
          <div className="notice warn rv" role="status">
            <Icon name="alert" size={18} />
            <p><b>{t('Dispute open: {reason}.', { reason: t(b.dispute.reason) })}</b> {t('{amt} is frozen. {name} has 3 days to send evidence, and our team decides within 7 days. If it’s still unresolved, it goes to the Consumer Claims Tribunal.', { amt: rm(sum - b.released), name: c.name })}</p>
          </div>
        )}

        <div className="card pax-card rv">
          <span><b>{b.pax}</b> {t('guests')}<small>{s.phase ? t('Locked 14 days before. Extra guests are a paid top-up.') : t('You can change this until {date}.', { date: day(14) })}</small></span>
          {!s.phase && (
            <span className="stepper">
              <button onClick={() => d({ type: 'pax', pax: b.pax - 10 })} aria-label={t('10 fewer guests')}><Icon name="minus" size={16} /></button>
              <button onClick={() => d({ type: 'pax', pax: b.pax + 10 })} aria-label={t('10 more guests')}><Icon name="plus" size={16} /></button>
            </span>
          )}
        </div>

        <ol className="tl">
          <li className={`rv ${st(b.paid > 0, b.status === 'agreed')}`}>
            <p className="mono tl-when">{t('At booking')}</p>
            <h3>{t('50% deposit, held by Curlec')}</h3>
            {b.paid ? <p>{t('{amt} paid. None of it went straight to the caterer.', { amt: rm(sum / 2) })}</p>
              : <><p>{t('Pay within 3 days of the caterer accepting, or the date is freed.')}</p><button className="btn btn-primary mono" onClick={() => go('checkout', { kind: 'deposit' })}>{t('Pay {amt}', { amt: rm(sum / 2) })}</button></>}
          </li>

          <li className={`rv ${st(b.receipts.length > 0 && !b.pending, b.paid > 0 && !paidUp)}`}>
            <p className="mono tl-when">{t('Any time after')}</p>
            <h3>{t('Ingredient receipts')}</h3>
            {b.receipts.length ? (
              <ul className="rcpts">
                {b.receipts.map((r, i) => <li key={i}><Icon name="receipt" size={16} /><span>{r.supplier}</span><b>{rm(r.amount)}</b><small>{r.released === r.amount ? t('Released') : t('{amt} released', { amt: rm(r.released) })}</small></li>)}
              </ul>
            ) : <p>{t('{name} uploads market receipts as they buy. You see every one, and only that exact amount is released.', { name: c.name })}</p>}
            {b.pending > 0 && !paidUp && (
              <><p className="pending">{t('{amt} of receipts is waiting. It releases when you pay the balance.', { amt: rm(b.pending) })}</p>
                <button className="btn btn-ghost mono" onClick={() => go('checkout', { kind: 'balance' })}>{t('Top up early')}</button></>
            )}
          </li>

          <li className={`rv ${st(paidUp, s.phase >= 1 && !paidUp && b.paid > 0)}`}>
            <p className="mono tl-when">{day(14)} &middot; {t('14 days before')}</p>
            <h3>{t('Headcount locks, 100% secured')}</h3>
            {paidUp ? <p>{t('Fully paid. {name} can cook knowing the money is there.', { name: c.name })}</p> : (
              <><p>{t('Pay the remaining {amt}. Reminders go out 21, 17 and 15 days before. Unpaid bookings auto-cancel.', { amt: rm(sum - b.paid) })}</p>
                {b.paid > 0 && <button className={s.phase >= 1 ? 'btn btn-primary mono' : 'btn btn-ghost mono'} onClick={() => go('checkout', { kind: 'balance' })}>{s.phase >= 1 ? t('Pay {amt}', { amt: rm(sum - b.paid) }) : t('Pay early')}</button>}</>
            )}
          </li>

          <li className={`rv ${st(['received', 'complete', 'dispute'].includes(b.status), s.phase === 2 && b.status === 'active')}`}>
            <p className="mono tl-when">{day()} &middot; {t('Event day')}</p>
            <h3>{t('Confirm the food arrived')}</h3>
            {s.phase < 2 ? <p>{t('The caterer uploads timestamped delivery photos. You tap Makanan Diterima and 80% is released.')}</p>
              : b.photos ? (
                <>
                  <div className="dphotos">{PHOTOS.map(([src, time]) => <figure key={time}><img src={src} alt="" /><figcaption className="mono">{time}</figcaption></figure>)}</div>
                  {b.status === 'active' && <p>{t('Delivered by {name}. If you don’t confirm by midnight, the main payment releases automatically.', { name: c.name })}</p>}
                </>
              ) : <p>{t('Waiting for {name}’s delivery photos.', { name: c.name })} <span className="demo-tip">{t('Demo: switch to Caterer to upload them.')}</span></p>}
            {b.status === 'received' && <p className="ok-line"><Icon name="check" size={16} /> {t('You confirmed delivery. {amt} released.', { amt: rm(sum * .8) })}</p>}
          </li>

          <li className={`rv ${st(b.status === 'complete', b.status === 'received')}`}>
            <p className="mono tl-when">{t('48 hours after')}</p>
            <h3>{t('Final 20%, automatically')}</h3>
            {b.status === 'complete' ? <p>{t('All {amt} released. Thank you for booking safely.', { amt: rm(sum) })}</p>
              : b.status === 'dispute' ? <p>{t('Frozen while the dispute is reviewed.')}</p>
              : s.phase >= 2 && !b.photos ? <p>{t('Nothing is released without delivery photos. If the caterer didn’t show up, raise a dispute.')}</p>
              : <p>{t('Releases on its own if nobody raises a dispute. Nobody can hold the caterer’s money hostage.')}</p>}
            {/* from event day on, including when the caterer never delivered */}
            {s.phase >= 2 && (b.status === 'active' || b.status === 'received') && <button className="link-btn" onClick={() => go('dispute')}>{t('Something wrong? Raise a dispute')}</button>}
          </li>
        </ol>

        {b.status === 'complete' && <Review />}
      </div>
      {s.phase === 2 && b.status === 'active' && b.photos && (
        <Foot><button className="btn btn-primary btn-block mono diterima" onClick={() => { d({ type: 'received' }); setParty(true); }}><Icon name="check" size={18} /> Makanan Diterima</button></Foot>
      )}
      {party && (
        <button className="party" onClick={() => setParty(false)} aria-label={t('Close')}>
          <DitherArt className="party-art" art="burst" animate />
          <span className="t-title">{t('Thank you!')}</span>
          <span className="t-sub">{t('{amt} released to {name}.', { amt: rm(sum * .8), name: c.name })}<br />{t('The last 20% follows in 48 hours.')}</span>
        </button>
      )}
    </>
  );
}
Tracker.title = 'Host: booking tracker';

// verified review: only a completed booking can leave one
function Review() {
  const [s, d, , t] = useProto();
  const [stars, setStars] = useState(0), [text, setText] = useState('');
  const r = s.booking.review;
  if (r) return (
    <div className="card review rv" style={{ marginTop: 20 }}>
      <span className="stars">{'★'.repeat(r.stars)}<span className="muted">{'★'.repeat(5 - r.stars)}</span></span>
      <blockquote>{r.text || t('No comment.')}</blockquote>
      <p className="mono" style={{ marginTop: 10, fontSize: 10, color: 'var(--ok)' }}>{t('Posted as a verified booking review')}</p>
    </div>
  );
  return (
    <div className="card rv" style={{ marginTop: 20 }}>
      <p className="label mono" style={{ marginTop: 0 }}>{t('Rate your caterer')}</p>
      <div className="rate" role="radiogroup" aria-label={t('Stars')}>
        {[1, 2, 3, 4, 5].map(n => <button key={n} role="radio" aria-checked={stars === n} aria-label={t('{n} out of 5', { n })} className={n <= stars ? 'on' : ''} onClick={() => setStars(n)}>★</button>)}
      </div>
      <Field label={t('What should other hosts know?')}><textarea value={text} onChange={e => setText(e.target.value)} /></Field>
      <button className="btn btn-primary mono" style={{ marginTop: 12 }} disabled={!stars} onClick={() => d({ type: 'review', review: { stars, text: text.trim() } })}>{t('Post review')}</button>
    </div>
  );
}

// raise a dispute within 48 hours: freeze what's left, both sides send evidence, decision within 7 days
export function Dispute() {
  const [s, d, , t] = useProto();
  const [reason, setReason] = useState(''), [note, setNote] = useState(''), [photos, setPhotos] = useState(0), [tried, setTried] = useState(false);
  const b = s.booking;
  if (!b) return <><Bar title={t('Raise a dispute')} /><div className="body"><p className="t-sub">{t('No booking to dispute.')}</p></div></>;
  const frozen = total(b) - b.released;
  return (
    <>
      <Bar title={t('Raise a dispute')} />
      <div className="body">
        <h1 className="t-title">{t('Tell us what went wrong.')}</h1>
        <p className="t-sub">{t('The remaining {amt} is frozen as soon as you send this.', { amt: rm(frozen) })}</p>
        <fieldset className="methods" style={{ marginTop: 20 }}>
          <legend className="mono field-label">{t('What happened?')}</legend>
          {REASONS.map(r => <label key={r} className={reason === r ? 'method on' : 'method'}><input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} /> {t(r)}</label>)}
        </fieldset>
        {tried && !reason && <p className="field-hint" role="alert" style={{ color: '#b3261e' }}>{t('Choose what happened.')}</p>}
        <Field label={t('Details')} hint={t('Times, how many guests went without, anything the caterer said.')}><textarea value={note} onChange={e => setNote(e.target.value)} /></Field>
        <p className="field-label mono" style={{ marginTop: 16 }}>{t('Evidence')}</p>
        <div className="evid">
          {Array.from({ length: photos }, (_, i) => <span key={i} className="evid-tile mono">IMG_{2041 + i}</span>)}
          {photos < 4 && <button className="evid-add" onClick={() => setPhotos(photos + 1)}><Icon name="camera" /> <span>{t('Add photo')}</span></button>}
        </div>
        <ol className="sched" style={{ marginTop: 24 }}>
          <li><b>{t('Within 3 days')}</b><span>{t('Both sides send evidence. A side that doesn’t submit loses.')}</span></li>
          <li><b>{t('Within 7 days')}</b><span>{t('Our team decides, using the agreement, chat, photos and receipts.')}</span></li>
          <li><b>{t('If still unresolved')}</b><span>{t('Consumer Claims Tribunal or a police report, with the full evidence trail.')}</span></li>
        </ol>
      </div>
      <Foot><button className="btn btn-primary btn-block mono" onClick={() => {
        if (!reason) return setTried(true);
        d({ type: 'dispute', dispute: { reason, note: note.trim(), photos } }); d({ type: 'jump', screen: 'tracker' });
      }}>{t('Freeze {amt} and send', { amt: rm(frozen) })}</button></Foot>
    </>
  );
}
Dispute.title = 'Host: raise a dispute';
