'use client';
import { useState } from 'react';
import { useProto, Bar, Foot, Icon, Working, Row } from './ui';

// shortcut: a sample applicant so the admin screen works even if nobody signed up as a caterer in this demo
const SAMPLE = { business: 'Teratak Katering', owner: 'Rosnah binti Ahmad', phone: '013-222 1010', ekyc: true,
  biz: { type: 'lhdn', no: 'IG12345678090' }, bank: { bank: 'Bank Islam', acc: '12045010334567', name: 'ROSNAH AHMAD' }, status: 'review' };
const mask = acc => '•••• ' + acc.replace(/\D/g, '').slice(-4);

// admin verification checklist: system checks are pre-filled, the two manual checks need a person to tick them
export function Admin() {
  const [s, d, , t] = useProto();
  const a = s.applicant?.status && s.applicant.status !== 'draft' ? s.applicant : SAMPLE;
  const [mule, setMule] = useState(false), [scan, setScan] = useState('idle'), [seen, setSeen] = useState(false);
  const decide = status => { if (a === SAMPLE) d({ type: 'apply', applicant: SAMPLE }); d({ type: 'applicant', patch: { status } }); };
  const decided = a.status === 'verified' || a.status === 'rejected';
  return (
    <>
      <Bar title={t('Verification queue')} back={false} right={<button className="icon-btn" onClick={() => d({ type: 'logout' })} aria-label={t('Log out')}><Icon name="logout" /></button>} />
      <div className="body">
        <p className="mono result-count">{t('Admin · 1 application waiting')}</p>
        <h1 className="t-title">{a.business}</h1>
        <p className="t-sub">{a.owner} &middot; {a.phone}</p>
        {decided && <p className={a.status === 'verified' ? 'match ok' : 'match no'}><Icon name={a.status === 'verified' ? 'check' : 'x'} size={16} /> {a.status === 'verified' ? t('Approved. Verified badge is live.') : t('Rejected. The caterer has been told why.')}</p>}

        <p className="label mono">{t('Automatic checks')}</p>
        <ul className="checks">
          <li className="rv"><span className="tick"><Icon name="check" size={14} /></span><span><b>{t('eKYC + live face check')}</b><small>{t('Face matched to IC photo, head-turn liveness passed')}</small></span></li>
          <li className="rv"><span className="tick"><Icon name="check" size={14} /></span><span><b>{a.biz?.type === 'ssm' ? t('SSM registration') : t('LHDN registration (home-based)')}</b><small>{a.biz?.no}</small></span></li>
          <li className="rv"><span className="tick"><Icon name="check" size={14} /></span><span><b>{t('Bank name match')}</b><small>{a.bank?.bank} {mask(a.bank?.acc || '0000')} &middot; {a.bank?.name}</small></span></li>
        </ul>

        <p className="label mono">{t('Checks by a person')}</p>
        <div className="card rv">
          <p className="adm-h"><b>Semak Mule</b><span className="mono">PDRM</span></p>
          <Row k={t('Bank account')} v={mask(a.bank?.acc || '0000')} />
          <Row k={t('Phone')} v={a.phone} />
          <label className="agree" style={{ marginTop: 10 }}>
            <input type="checkbox" checked={mule} disabled={decided} onChange={e => setMule(e.target.checked)} />
            <span>{t('I checked both on Semak Mule. No police reports linked.')}</span>
          </label>
        </div>

        <div className="card rv" style={{ marginTop: 10 }}>
          <p className="adm-h"><b>{t('Background scan')}</b><span className="mono">{t('AI, then you')}</span></p>
          {scan === 'idle' && <button className="btn btn-ghost mono" style={{ marginTop: 10 }} disabled={decided} onClick={() => setScan('run')}>{t('Run web scan')}</button>}
          {scan === 'run' && <Working label={t('Searching news, forums and social posts for “{name}”', { name: a.business })} ms={1800} done={() => setScan('done')} />}
          {scan === 'done' && (
            <>
              <ul className="hits">
                <li><span className="mono">Facebook</span> {t('Food review group post, 2025. Positive.')}</li>
                <li><span className="mono">Lowyat forum</span> {t('Thread recommending home caterers. Neutral mention.')}</li>
              </ul>
              <p className="field-hint">{t('The scan found no scam reports. It only flags; you decide.')}</p>
              <label className="agree" style={{ marginTop: 10 }}>
                <input type="checkbox" checked={seen} disabled={decided} onChange={e => setSeen(e.target.checked)} />
                <span>{t('I reviewed these results myself.')}</span>
              </label>
            </>
          )}
        </div>
      </div>
      {!decided && (
        <Foot>
          <button className="btn btn-primary btn-block mono" disabled={!mule || !seen} onClick={() => decide('verified')}>{t('Approve and give badge')}</button>
          <button className="link-btn" style={{ color: '#b3261e' }} onClick={() => decide('rejected')}>{t('Reject application')}</button>
        </Foot>
      )}
    </>
  );
}
Admin.title = 'Admin: verification checklist';
