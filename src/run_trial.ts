import {set_trial_context,type TrialBuilder,type TaskSettings,type StimBank,type TrialSnapshot} from 'psyflow-web';
import {acquisitionOutcome} from './utils';
type Settings=TaskSettings & Record<string,unknown>;
export function run_trial(trial:TrialBuilder,condition:string,{settings,stimBank}:{settings:Settings;stimBank:StimBank}):TrialBuilder {
  const cue=(settings.cue_words as Record<string,string>)[condition],triggers=settings.triggers as Record<string,number>;
  const continueKey=String(settings.continue_key),submitKey=String(settings.submit_key),skipKey=String(settings.skip_key);
  const demo=settings.preview_mode==='demo';
  const meta={participant_id:String(settings.subject_id),subject_id:Number(settings.subject_id),
    run_mode:demo?'demo':'human',schedule_seed:settings.overall_seed,synthetic_fixture:demo,
    cue_word:cue,cue_valence:(settings.cue_valence as Record<string,string>)[condition],
    is_practice:trial.block_id==='practice',material_version:settings.material_version};
  Object.entries(meta).forEach(([k,v])=>trial.setTrialState(k,v));
  const ready=trial.unit('ready').addStim(stimBank.get('ready'));
  set_trial_context(ready,{trial_id:trial.trial_id,phase:'ready',deadline_s:null,valid_keys:[continueKey],block_id:trial.block_id,condition_id:condition,stim_id:'ready'});
  ready.waitAndContinue({keys:[continueKey]}).to_dict();
  const retrieval=trial.unit('retrieval').addStim(stimBank.get_and_format('cue',{cue_word:cue}),stimBank.get('retrieval_hint'),stimBank.get('privacy_hint'));
  set_trial_context(retrieval,{trial_id:trial.trial_id,phase:'retrieval',deadline_s:Number(settings.retrieval_duration),valid_keys:[continueKey,skipKey],block_id:trial.block_id,condition_id:condition,stim_id:'cue+retrieval_hint+privacy_hint'});
  retrieval.captureResponse({keys:[continueKey,skipKey],duration:Number(settings.retrieval_duration),terminate_on_response:true,onset_trigger:triggers.retrieval_onset,response_trigger:{[continueKey]:triggers.ready_response,[skipKey]:triggers.retrieval_skip},timeout_trigger:triggers.retrieval_timeout}).to_dict();
  const entry=trial.unit('entry').when(s=>s.units.retrieval?.response===continueKey).addStim(stimBank.get_and_format('entry_cue',{cue_word:cue}),stimBank.get('entry_hint'),stimBank.rebuild('editor',{text:'',multiline:settings.entry_multiline===true}),stimBank.get('entry_footer'));
  set_trial_context(entry,{trial_id:trial.trial_id,phase:'entry',deadline_s:Number(settings.entry_duration),valid_keys:[submitKey,skipKey],block_id:trial.block_id,condition_id:condition,stim_id:'entry_cue+editor+entry_hint+entry_footer'});
  // This public state patch is applied to the current result BEFORE raw/reduced serialization.
  entry.set_state({response_text:(s:TrialSnapshot)=>s.units.entry?.response===skipKey?'':String(s.units.entry?.response_text??'')});
  entry.captureResponse({keys:[submitKey,skipKey],duration:Number(settings.entry_duration),terminate_on_response:true,onset_trigger:triggers.entry_onset,response_trigger:{[submitKey]:triggers.entry_submit,[skipKey]:triggers.entry_skip},timeout_trigger:triggers.entry_timeout}).to_dict();
  const saved=trial.unit('saved').addStim(stimBank.get('saved'));
  set_trial_context(saved,{trial_id:trial.trial_id,phase:'saved',deadline_s:Number(settings.saved_duration),valid_keys:[],block_id:trial.block_id,condition_id:condition,stim_id:'saved'});
  saved.show({duration:Number(settings.saved_duration),onset_trigger:triggers.saved_onset}).to_dict();
  if(trial.block_id==='practice'){
    const check=trial.unit('practice_check').addStim(stimBank.get('practice_check'));
    set_trial_context(check,{trial_id:trial.trial_id,phase:'practice_check',deadline_s:null,valid_keys:[continueKey],block_id:trial.block_id,condition_id:condition,stim_id:'practice_check'});
    check.waitAndContinue({keys:[continueKey]}).to_dict();
  }
  trial.finalize((s,_r,h)=>{const a=s.units.retrieval??{},b=s.units.entry??{};Object.entries(acquisitionOutcome(a.response,a.rt,b.response,b.rt,b.response_text,continueKey,submitKey,skipKey)).forEach(([k,v])=>h.setTrialState(k,v));});
  return trial;
}
