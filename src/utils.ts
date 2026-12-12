import type {TaskSettings,StimBank} from 'psyflow-web';

export function prepareProtocol(settings:TaskSettings, bank:StimBank):void {
  const editor=bank.resolve('editor');
  if(settings.synthetic_fixture||settings.synthetic_text||editor.type!=='textbox'||editor.text||settings.entry_multiline!==true)
    throw new Error('Expected a blank private editor without answer fixtures');
  const practice=['practice_car','practice_tree'];
  const formal=['happy','sorry','safe','angry','interested','clumsy','successful','hurt','surprised','lonely'];
  const cues=[...practice,...formal];
  const same=(labels:unknown,expected:string[])=>Array.isArray(labels)&&labels.length===expected.length&&labels.every((label,i)=>label===expected[i]);
  if(!same(settings.practice_conditions,practice)||!same(settings.formal_conditions,formal)||!same(settings.conditions,cues)
      ||settings.total_blocks!==2||settings.total_trials!==12||settings.condition_weights!=null)
    throw new Error('Expected the fixed AMT practice and formal cue sequence');
  const words=cues.map(k=>(settings.cue_words as Record<string,string>)[k]);
  if(words.some(w=>typeof w!=='string'||!w.trim())||new Set(words).size!==cues.length||
      cues.some((k,i)=>(settings.cue_valence as Record<string,string>)[k] !== (i<2?'neutral':i%2?'negative':'positive')))
    throw new Error('Expected distinct cues with neutral practice and alternating formal valence');
  if(settings.continue_key!=='space'||settings.submit_key!=='f2'||settings.skip_key!=='f8'||
      settings.retrieval_duration!==60||settings.entry_duration!==60||settings.saved_duration!==.6)
    throw new Error('Response keys or research timings disagree with AMT instructions');
  settings.block_seed=[settings.overall_seed,settings.overall_seed];
}

const latency=(rt:unknown)=>typeof rt==='number'&&Number.isFinite(rt)&&rt>=0&&rt<=60?rt:null;
export function validParticipantId(value:unknown):boolean{return /^[1-9][0-9]{5}$/.test(String(value));}
export function acquisitionOutcome(retrievalKey:unknown,retrievalRt:unknown,entryKey:unknown,entryRt:unknown,text:unknown,continueKey='space',submitKey='f2',skipKey='f8') {
  const skipped=retrievalKey===skipKey||entryKey===skipKey,ready=retrievalKey===continueKey;
  const responseText=skipped||!ready?'':String(text??'');
  const status=skipped?'skipped':!ready?'retrieval_timeout':entryKey===submitKey?(responseText.trim()?'submitted':'submitted_empty'):(responseText.trim()?'entry_timeout_text':'entry_timeout_empty');
  return {response_text:responseText,acquisition_status:status,voluntary_skip:skipped,
    retrieval_ready_rt_s:ready&&!skipped?latency(retrievalRt):null,
    entry_submit_rt_s:ready&&entryKey===submitKey&&!skipped?latency(entryRt):null,
    coding_status:responseText.trim()?'pending':'not_applicable',memory_type:null,specificity_score:null,
    latency_measure:'self_declared_readiness_not_verbal_onset'};
}
