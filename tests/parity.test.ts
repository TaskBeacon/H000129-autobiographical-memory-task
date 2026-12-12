import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parsePsyflowConfig,TaskSettings,StimBank,runPsyflowExperiment,type TrialSnapshot} from 'psyflow-web';
import {buildTrials} from '../main';
import {acquisitionOutcome,validParticipantId} from '../src/utils';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=path.resolve(root,'../T000129-autobiographical-memory-task');
const text=fs.readFileSync(`${root}/config/config.yaml`,'utf8'),config=parsePsyflowConfig(text);
const settings=TaskSettings.from_dict(config.task_config) as TaskSettings & Record<string,unknown>;
settings.triggers=config.trigger_config;settings.subject_id='900129';
const trials=buildTrials(settings,new StimBank(config.stim_config));
const formal=trials.filter(t=>t.block_id==='formal');
describe('AMT129 parity/privacy contract',()=>{
  it('accepts only six-digit neutral numeric pseudonyms',()=>{
    expect(validParticipantId('900129')).toBe(true);expect(validParticipantId(900129)).toBe(true);
    for(const value of ['name','a@b.com','９００１２９','000129',129,'900129.1'])expect(validParticipantId(value)).toBe(false);
  });
  it('distinguishes the demo button from a manually entered identical pseudonym',()=>{
    for(const demo of [false,true]){
      const s=TaskSettings.from_dict(config.task_config);
      s.add_subinfo({subject_id:100000,...(demo?{preview_mode:'demo'}:{})});
      s.triggers=config.trigger_config;
      const rows=buildTrials(s,new StimBank(config.stim_config)).filter(t=>!t.exclude_from_reduced);
      expect(s.block_seed).toEqual([129031,129031]);
      for(const trial of rows)expect(trial.trial_state).toMatchObject({participant_id:'100000',subject_id:100000,
        synthetic_fixture:demo,run_mode:demo?'demo':'human',schedule_seed:129031});
    }
  });
  it('rejects fixture answers, missing practice, reordered cues, timing and key drift',()=>{
    for(const patch of [{synthetic_text:{happy:'fixture'}},{practice_conditions:[]},{entry_duration:.7},
        {skip_key:'f2'},{formal_conditions:[...settings.formal_conditions as string[]].reverse()},
        {cue_valence:{...settings.cue_valence as object,happy:'negative'}}]){
      const s=Object.assign(TaskSettings.from_dict(config.task_config),{subject_id:'900129'},patch);
      expect(()=>buildTrials(s,new StimBank(config.stim_config))).toThrow();
    }
    expect(text).toContain('超时保留草稿');
  });
  it('retains submitted text but omits invalid or orphaned latencies',()=>{
    for(const rt of [NaN,Infinity,-1,60.1,true,'1']){
      expect(acquisitionOutcome('space',rt,'f2',rt,'测试')).toMatchObject({
        acquisition_status:'submitted',response_text:'测试',retrieval_ready_rt_s:null,entry_submit_rt_s:null});
    }
    expect(acquisitionOutcome(null,null,'f2',1,'测试')).toMatchObject({response_text:'',entry_submit_rt_s:null});
  });
  it('keeps identical canonical config and12-trial sequential schedule',()=>{
    expect(text).toBe(fs.readFileSync(`${source}/config/config.yaml`,'utf8'));
    expect(formal.map(t=>t.condition)).toEqual(['happy','sorry','safe','angry','interested','clumsy','successful','hurt','surprised','lonely']);
    expect(trials.filter(t=>!t.exclude_from_reduced)).toHaveLength(12);
    for(const t of formal){expect(t.units.map(s=>s.unit_label)).toEqual(['ready','retrieval','entry','saved']);expect(t.units[1].duration).toBe(60);expect(t.units[2].duration).toBe(60);expect(t.units[2].response_cfg?.keys).toEqual(['f2','f8']);expect(t.units[3].duration).toBe(.6);}
  });
  it('matches actual Python acquisition semantics acrossall branches',()=>{
    const fixture=JSON.parse(fs.readFileSync(`${source}/validation/native_semantics.json`,'utf8'));
    for(const row of fixture.rows){
      const out=acquisitionOutcome(row.retrieval_response,row.retrieval_rt,row.entry_response,row.entry_rt,row.entry_response_text);
      for(const [key,value] of Object.entries(out))expect(row[key]??null).toEqual(value);
    }
  });
  it('public current-stage patch clears skipped text before raw serialization, finalizer retains null scores',()=>{
    const trial=formal[0],entry=trial.units[2];
    for(const response of ['f8','f2',null]){
      const state:Record<string,unknown>={...trial.trial_state};
      const snap:TrialSnapshot={trial_id:trial.trial_id,block_id:trial.block_id,trial_index:trial.trial_index,condition:trial.condition,units:{retrieval:{response:'space',rt:.5},entry:{response,rt:response?1.2:null,response_text:'SYNTHETIC129_DISCARD_SECRET_8C2'}},trial_state:state};
      const patch=entry.state_patch?.response_text;
      if(typeof patch!=='function')throw new Error('expected public callback');
      snap.units.entry.response_text=patch(snap,{getReducedRows:()=>[],sumReducedField:()=>0});
      for(const fn of trial.finalizers)fn(snap,{getReducedRows:()=>[],sumReducedField:()=>0},{setTrialState:(k,v)=>{state[k]=v;},getUnitState:(l,k)=>snap.units[l]?.[k]});
      expect(state.response_text).toBe(response==='f8'?'':'SYNTHETIC129_DISCARD_SECRET_8C2');expect(state.memory_type).toBeNull();expect(state.specificity_score).toBeNull();
      expect(state.entry_submit_rt_s).toBe(response==='f2'?1.2:null);
    }
  });
  it('skips entry on retrieval skip/timeout and shares offline coding verbatim',()=>{
    const predicate=formal[0].units[2].when;if(typeof predicate!=='function')throw new Error('expected predicate');
    for(const response of ['f8',null]){const snap:TrialSnapshot={trial_id:1,block_id:'formal',trial_index:0,condition:'happy',units:{retrieval:{response}},trial_state:{}};expect(predicate(snap,{getReducedRows:()=>[],sumReducedField:()=>0})).toBe(false);}
    for(const name of ['scripts/coding.py','references/coding_manual.md'])expect(fs.readFileSync(`${root}/${name}`,'utf8')).toBe(fs.readFileSync(`${source}/${name}`,'utf8'));
  });
  it('actual shared runtime exports scrub F8 and preserve submitted Chinese in all3 formats',async()=>{
    const display=document.createElement('div');document.body.appendChild(display);
    const cloned=TaskSettings.from_dict(config.task_config) as TaskSettings & Record<string,unknown>;
    Object.assign(cloned,{triggers:config.trigger_config,subject_id:'900129'});
    const bank=new StimBank(config.stim_config),plan=buildTrials(cloned,bank).filter(t=>t.block_id==='formal').slice(0,2);
    const seen=new WeakSet<Element>();let entries=0;
    const timer=window.setInterval(()=>{
      const stage=display.querySelector<HTMLElement>('[data-psyflow-unit-label]');if(!stage||seen.has(stage))return;
      seen.add(stage);let key=' ',code='Space';
      if(stage.dataset.psyflowUnitLabel==='entry'){
        const input=stage.querySelector<HTMLInputElement|HTMLTextAreaElement>('[data-psyflow-text-entry]')!;
        expect(input.tagName).toBe('TEXTAREA');expect(input.value).toBe('');entries+=1;
        input.value=entries===1?'SYNTHETIC129_DISCARD_SECRET_8C2\n合成丢弃第二行':'合成测试：一次傍晚在公园找回伞。\n合成第二行';
        key=entries===1?'F8':'F2';code=key;
      }
      window.dispatchEvent(new KeyboardEvent('keydown',{key,code,bubbles:true}));
    },10);
    try{
      const result=await runPsyflowExperiment({display_element:display,stimBank:bank,trials:plan,settings:cloned});
      expect(result.reduced_rows.map(r=>r.acquisition_status)).toEqual(['skipped','submitted']);
      for(const exportText of [result.raw_jsonl,result.reduced_csv,result.reduced_json]){
        expect(exportText).not.toContain('SYNTHETIC129_DISCARD_SECRET_8C2');expect(exportText).not.toContain('合成丢弃第二行');expect(exportText).toContain('合成测试：一次傍晚在公园找回伞。');
      }
      expect(result.reduced_rows[1].response_text).toBe('合成测试：一次傍晚在公园找回伞。\n合成第二行');
      expect(JSON.parse(result.reduced_json)[1].response_text).toBe('合成测试：一次傍晚在公园找回伞。\n合成第二行');
      expect(result.reduced_csv).toContain('合成测试：一次傍晚在公园找回伞。\n合成第二行');
      const raw=result.raw_rows.find(r=>r.trial_id===plan[0].trial_id&&r.unit_label==='entry')!;expect(raw.extra_data.response_text).toBe('');
    }finally{window.clearInterval(timer);display.remove();}
  });
});
