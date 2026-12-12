"""Offline AMT coding: original rubric, no content classifier or network calls."""
import argparse,copy,csv,json,secrets,random
from math import isfinite
from pathlib import Path
CATEGORIES=('specific','categorical','extended','semantic_nonmemory','uncodable')
STATUSES=('submitted','submitted_empty','entry_timeout_text','entry_timeout_empty','retrieval_timeout','skipped')

def read_rows(path):
    path=Path(path)
    if path.suffix=='.csv':
        with path.open(encoding='utf-8-sig',newline='') as f: rows=list(csv.DictReader(f))
        for row in rows:
            for k in ['is_practice','voluntary_skip','synthetic_fixture']:
                if k=='synthetic_fixture' and k not in row:continue
                value=row[k]
                if value not in ['True','False','true','false']: raise ValueError('invalid boolean '+k)
                row[k]=value.lower()=='true'
            for k in ['retrieval_ready_rt_s','entry_submit_rt_s']:
                row[k]=float(row[k]) if row.get(k) else None
    else: rows=json.loads(path.read_text(encoding='utf-8-sig'))
    return rows

def checked_sources(rows):
    seen=set()
    modes=set()
    for row in rows:
        key=(str(row['participant_id']),str(row['trial_id']))
        if key in seen: raise ValueError('duplicate participant/trial')
        seen.add(key)
        if str(row.get('subject_id',key[0]))!=key[0]:raise ValueError('pseudonym mismatch')
        mode=row.get('run_mode')
        if mode is not None and (mode not in ('human','qa','sim','demo') or row.get('synthetic_fixture') is not (mode!='human')):
            raise ValueError('inconsistent run provenance')
        modes.add(mode or ('legacy_fixture' if row.get('synthetic_fixture') else 'legacy'))
        if len(modes)>1:raise ValueError('separate acquisition modes before coding')
        if type(row['is_practice']) is not bool or type(row['voluntary_skip']) is not bool:raise ValueError('bool required')
        status=row['acquisition_status'];text=row['response_text']
        if status not in STATUSES or not isinstance(text,str):raise ValueError('invalid acquisition data')
        if (status=='skipped')!=row['voluntary_skip']:raise ValueError('skip mismatch')
        if status in ('skipped','retrieval_timeout','submitted_empty','entry_timeout_empty') and text.strip():raise ValueError('text in empty/skip row')
        if status in ('submitted','entry_timeout_text') and not text.strip():raise ValueError('missing text')
        if status=='skipped' and (text or row.get('entry_response_text')):raise ValueError('retained skipped text')
        if row['cue_valence'] not in ('positive','negative','neutral') or (row['cue_valence']=='neutral')!=row['is_practice']:
            raise ValueError('invalid practice/valence pairing')
        for field in ('retrieval_ready_rt_s','entry_submit_rt_s'):
            rt=row.get(field)
            if rt is None:continue
            if (type(rt) not in (int,float) or not isfinite(rt) or not 0<=rt<=60 or
                    status in ('skipped','retrieval_timeout') or
                    field=='entry_submit_rt_s' and status not in ('submitted','submitted_empty')):
                raise ValueError('invalid latency for acquisition status')
        yield row, bool(text.strip()) and not row['is_practice'] and not row['voluntary_skip']


def prepare(rows):
    links=[];items=[]
    for row,eligible in checked_sources(rows):
        token=secrets.token_hex(12)
        links.append(dict(item_id=token,source=copy.deepcopy(row),eligible=eligible))
        if eligible:items.append(dict(item_id=token,response_text=row['response_text'],category=None,note=''))
    random.SystemRandom().shuffle(items)
    packet=dict(schema='amt129-v1',rater_id='',independent_and_blinded=False,items=items)
    return packet,dict(schema='amt129-v1',links=links)

def validate(linkage,rater):
    if rater.get('schema')!='amt129-v1' or rater.get('independent_and_blinded') is not True:raise ValueError('schema/blinding attestation required')
    if not isinstance(rater.get('rater_id'),str) or not rater['rater_id'].strip():raise ValueError('rater ID required')
    expected={r['item_id']:r['source']['response_text'] for r in linkage['links'] if r['eligible']}
    indexed={r['item_id']:r for r in rater['items']}
    if len(indexed)!=len(rater['items']) or indexed.keys()!=expected.keys():raise ValueError('missing/duplicate/unexpected items')
    for key,r in indexed.items():
        if r.get('response_text')!=expected[key]:raise ValueError('altered text')
        if r.get('category') not in CATEGORIES:raise ValueError('all items must receive a valid human category')
        if not isinstance(r.get('note'),str) or not r['note'].strip():raise ValueError('human rationale required')
    return indexed

def finalize(linkage,a,b,adjudication=None):
    links=linkage['links']
    if linkage.get('schema')!='amt129-v1' or len({r['item_id'] for r in links})!=len(links):
        raise ValueError('invalid or duplicate private linkage')
    for link,(_,eligible) in zip(links,checked_sources(r['source'] for r in links)):
        if link['eligible'] is not eligible:raise ValueError('eligibility mismatch')
    ra=validate(linkage,a);rb=validate(linkage,b)
    ids=[r['rater_id'].strip().casefold() for r in [a,b]]
    if ids[0]==ids[1]:raise ValueError('two different raters required')
    adj=adjudication or dict(adjudicator_id='',decisions=[])
    decisions={x['item_id']:x for x in adj['decisions']}
    if len(decisions)!=len(adj['decisions']):raise ValueError('duplicate adjudication')
    if decisions and (not adj['adjudicator_id'].strip() or adj['adjudicator_id'].strip().casefold() in ids):raise ValueError('independent third adjudicator required')
    resolved={};used=set();conflicts=[];agree=0
    for key,x in ra.items():
        y=rb[key]
        if x['category']==y['category']:resolved[key]=x['category'];agree+=1
        elif key in decisions:
            d=decisions[key];used.add(key)
            if d.get('category') not in CATEGORIES or not isinstance(d.get('reason'),str) or not d['reason'].strip():raise ValueError('invalid adjudication')
            resolved[key]=d['category']
        else: conflicts.append(key)
    if set(decisions)!=used:raise ValueError('unexpected/unnecessary adjudication')
    rows=[]
    for link in linkage['links']:
        source=link['source'];key=link['item_id']
        rows.append({**source,'item_id':key,'memory_type':resolved.get(key),'coding_status':('pending_adjudication' if key in conflicts else 'human_coded' if key in resolved else 'not_applicable')})
    groups={}
    for sid in sorted({str(r['participant_id']) for r in rows}):
        groups[sid]={}
        for valence in ['all','positive','negative']:
            rr=[r for r in rows if str(r['participant_id'])==sid and not r['is_practice'] and (valence=='all' or r['cue_valence']==valence)]
            attempted=[r for r in rr if not r['voluntary_skip']]
            coded=[r for r in attempted if r['memory_type'] in CATEGORIES[:-1]]
            missing=[r for r in attempted if r['acquisition_status'] in ('retrieval_timeout','submitted_empty','entry_timeout_empty')]
            unresolved=[r for r in attempted if r['memory_type']=='uncodable' or r['coding_status']=='pending_adjudication']
            counts={k:sum(r['memory_type']==k for r in attempted) for k in CATEGORIES}
            lat=[float(r['retrieval_ready_rt_s']) for r in attempted if r.get('retrieval_ready_rt_s') is not None]
            groups[sid][valence]=dict(presented_n=len(rr),skipped_n=len(rr)-len(attempted),attempted_n=len(attempted),missing_n=len(missing),unresolved_n=len(unresolved),classifiable_n=len(coded),counts=counts,
                acquisition_counts={s:sum(r['acquisition_status']==s for r in rr) for s in STATUSES},
                proportions_among_classifiable={k:counts[k]/len(coded) if coded else None for k in CATEGORIES[:-1]},
                proportions_per_attempted={k:counts[k]/len(attempted) if attempted and not unresolved else None for k in CATEGORIES[:-1]},
                missing_rate=len(missing)/len(attempted) if attempted else None,
                readiness_rt_mean_s=sum(lat)/len(lat) if lat else None,readiness_rt_n=len(lat))
    return dict(status='pending_adjudication' if conflicts else 'human_coded',conflicts=conflicts,rows=rows,by_participant=groups,initial_exact_agreement_n=agree,rated_n=len(ra),note='Rater declarations are attestations, not authenticated identities. No clinical norms or pilot reliability claim. Conditional proportions exclude missing/unresolved; attempted proportions remain null when unresolved.')

def write(path,obj):Path(path).write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding='utf8')
def main():
    p=argparse.ArgumentParser(description=__doc__);s=p.add_subparsers(dest='cmd',required=True)
    a=s.add_parser('prepare');a.add_argument('--input',required=True);a.add_argument('--out',required=True)
    a=s.add_parser('finalize');a.add_argument('--linkage',required=True);a.add_argument('--a',required=True);a.add_argument('--b',required=True);a.add_argument('--adjudication');a.add_argument('--out',required=True)
    args=p.parse_args()
    if args.cmd=='prepare':
        packet,link=prepare(read_rows(args.input));out=Path(args.out);out.mkdir(parents=True,exist_ok=False)
        write(out/'rater_A.json',packet);random.SystemRandom().shuffle(packet['items']);write(out/'rater_B.json',packet);write(out/'private_linkage.json',link);write(out/'adjudication.json',dict(adjudicator_id='',decisions=[]))
    else:
        load=lambda p:json.loads(Path(p).read_text(encoding='utf-8-sig'))
        result=finalize(load(args.linkage),load(args.a),load(args.b),load(args.adjudication) if args.adjudication else None);write(args.out,result)
        return 2 if result['conflicts'] else 0
    return 0
if __name__=='__main__':raise SystemExit(main())
