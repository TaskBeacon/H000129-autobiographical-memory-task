import {BlockUnit,StimBank,SubInfo,TaskSettings,TrialBuilder,mountTaskApp,next_trial_id,parsePsyflowConfig,reset_trial_counter,type CompiledTrial} from 'psyflow-web';
import {run_trial} from './src/run_trial';
import {prepareProtocol,validParticipantId} from './src/utils';
type Settings=TaskSettings & Record<string,unknown>;
export function buildTrials(settings:Settings,stimBank:StimBank):CompiledTrial[]{
  if(!validParticipantId(settings.subject_id))throw new Error(String(settings.participant_id_error));
  prepareProtocol(settings,stimBank);
  reset_trial_counter();const trials:CompiledTrial[]=[];
  const wait=(id:string)=>{const t=new TrialBuilder({trial_id:id,block_id:id,trial_index:-1,condition:id}).excludeFromReduced();t.unit(id).addStim(stimBank.get(id)).waitAndContinue({keys:[String(settings.continue_key)]});trials.push(t.build());};
  wait('privacy');wait('instruction');
  const blocks:[string,string[]][]=[['practice',settings.practice_conditions as string[]],['formal',settings.formal_conditions as string[]]];
  blocks.forEach(([label,conditions],idx)=>{
    if(!conditions.length)return;
    const block=new BlockUnit({block_id:label,block_idx:idx,settings,n_trials:conditions.length});
    // Web BlockUnit has no order=sequential option; native-equivalent configured sequence via documented callback.
    block.generate_conditions({func:()=>[...conditions]});
    block.conditions.forEach((condition,index)=>{
      const t=new TrialBuilder({trial_id:next_trial_id(),block_id:label,trial_index:index,condition});t.setTrialState('block_idx',idx);
      run_trial(t,condition,{settings,stimBank});trials.push(t.build());
    });
  });wait('good_bye');return trials;
}
export async function main(root:HTMLElement):Promise<unknown>{
  const r=await fetch(new URL('./config/config.yaml',import.meta.url));if(!r.ok)throw new Error(`Config load failed: ${r.status}`);
  const parsed=parsePsyflowConfig(await r.text(),import.meta.url);const settings=TaskSettings.from_dict(parsed.task_config) as Settings;settings.triggers=parsed.trigger_config;
  const subInfo=new SubInfo(parsed.subform_config),stimBank=new StimBank(parsed.stim_config);
  return mountTaskApp({root,task_id:'H000129-autobiographical-memory-task',task_name:String(settings.task_name),settings,subInfo,stimBank,buildTrials:()=>buildTrials(settings,stimBank)});
}
export default main;
