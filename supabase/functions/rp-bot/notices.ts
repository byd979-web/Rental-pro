// 47A. Text-only observer notices. SQL claim is atomic; ambiguous transport
// is not retried because Telegram can have delivered despite a lost response.
type NoticeCtx = Record<string, any>;
export function makeNotices(X: NoticeCtx) {
  const { admin, tg } = X;
  async function run(limit = 12) {
    const state = await admin.from("rp_config").select("value").eq("key","bot_notice_draft").maybeSingle();
    if(state.error || state.data?.value!=="draft") return {enabled:false,sent:0};
    let sent=0, uncertain=0, failed=0, retry=0;
    const deadline=Date.now()+12000;
    for(let i=0;i<Math.min(30,Math.max(1,limit))&&Date.now()<deadline;i++){
      const c=await admin.rpc("rp_notice_claim");
      if(c.error || !c.data)break;
      const n=c.data;
      let outcome="uncertain", msg:number|null=null, delay:number|null=null;
      try {
        // Recheck immediately before network send, even after a successful claim.
        const permission=await admin.rpc(n.event==="daily"?"rp_daily_observer":n.event==="diagnostic"?"rp_diag_observer":n.event==="driver_new"?"rp_driver_notice_observer":"rp_notice_observer",{p_uid:n.user,p_tg:n.recipient});
        if(permission.error||permission.data!==true){
          outcome="failed";
        } else {
        // No parse mode, no attached file/link, no raw forwarded receipt.
        const extra=n.event==="approved"&&X.details?await X.details(n).catch(()=>""):"";
        const fresh=extra?await admin.rpc("rp_notice_observer",{p_uid:n.user,p_tg:n.recipient}):permission;
        if(fresh.error||fresh.data!==true){outcome="failed";}else{
        const r=await tg("sendMessage",{chat_id:n.recipient,text:(String(n.message)+(extra?"\n"+extra:"")).slice(0,3500),disable_web_page_preview:true},AbortSignal.timeout(8000));
        if(r?.ok===true && Number.isSafeInteger(Number(r.result?.message_id)) && Number(r.result.message_id)>0){
          outcome="sent";msg=Number(r.result.message_id);
        } else if(r?.ok===false && r.error_code===429 && Number.isInteger(r.parameters?.retry_after) && r.parameters.retry_after>0 && r.parameters.retry_after<=86400) {
          // Telegram explicitly rejected; retry only at the stated time.
          outcome="retry";delay=r.parameters.retry_after;
        } else if(r?.ok===false && Number.isInteger(r.error_code) && r.error_code>=400 && r.error_code<500){
          outcome="failed";
        }
        }
        }
      } catch { /* lost response may have delivered: uncertain */ }
      try {
        const f=await admin.rpc("rp_notice_finish",{p_id:n.id,p_claim:n.claim,p_outcome:outcome,p_msg:msg,p_retry:delay});
        if(f.error || f.data!==true){uncertain++;continue;}
      } catch { uncertain++;continue; }
      if(outcome==="sent")sent++;
      else if(outcome==="retry")retry++;
      else if(outcome==="failed")failed++;
      else uncertain++;
    }
    return {enabled:true,sent,uncertain,failed,retry};
  }
  return {run};
}
