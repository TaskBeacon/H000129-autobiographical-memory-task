export function validParticipantId(value:unknown):boolean{return /^[1-9][0-9]{5}$/.test(String(value));}
export function acquisitionOutcome(retrievalKey:unknown,retrievalRt:unknown,entryKey:unknown,entryRt:unknown,text:unknown,continueKey='space',submitKey='f2',skipKey='f8') {
  const skipped=retrievalKey===skipKey||entryKey===skipKey,ready=retrievalKey===continueKey;
  const responseText=skipped||!ready?'':String(text??'');
  const status=skipped?'skipped':!ready?'retrieval_timeout':entryKey===submitKey?(responseText.trim()?'submitted':'submitted_empty'):(responseText.trim()?'entry_timeout_text':'entry_timeout_empty');
  return {response_text:responseText,acquisition_status:status,voluntary_skip:skipped,
    retrieval_ready_rt_s:ready&&!skipped?(retrievalRt??null):null,
    entry_submit_rt_s:entryKey===submitKey&&!skipped?(entryRt??null):null,
    coding_status:responseText.trim()?'pending':'not_applicable',memory_type:null,specificity_score:null,
    latency_measure:'self_declared_readiness_not_verbal_onset'};
}
