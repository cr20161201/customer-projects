// Per-order payment and periodic billing share settlement reporting, not payment objects.
if(read('settlement-version',0)!==2||bills.some(b=>b.source==='按单自动')){
 bills=bills.filter(b=>{if(b.source!=='按单自动')return true;let o=orders.find(o=>o.id===b.orderIds[0]);if(o){o.paymentStatus=b.status==='已结清'?'已结清':b.status==='待核对'?'待核对':'待付款';o.paymentReceipt=b.receipt||null}return false});
 profile.creditEnabled=true;save('profile',profile);storeBusiness();save('settlement-version',2)
}
const previousSeed=seedBusiness;seedBusiness=function(){previousSeed();bills=bills.filter(b=>{if(b.source!=='按单自动')return true;let o=orders.find(o=>o.id===b.orderIds[0]);o.paymentStatus=b.status==='已结清'?'已结清':'待付款';o.paymentReceipt=b.receipt||null;return false});profile.creditEnabled=true;save('profile',profile);storeBusiness();save('settlement-version',2)};
settlementState=function(o){return o.mode==='single'?(o.paymentStatus==='已结清'?'已结清':'未结清'):(billFor(o.id)?.status==='已结清'?'已结清':'未结清')};
eligibleOrders=function(){return orders.filter(o=>o.mode==='single'||o.confirmed)};
billLink=function(o){if(o.mode==='single')return `<a class="link" href="#order/${o.id}">订单付款记录</a>`;let b=billFor(o.id);return b?`<a class="link" href="#bill/${b.id}">${b.id}</a>`:'未出账'};
orderSettlementRows=function(list,select=false){return list.map(o=>{let b=billFor(o.id);return `<tr>${select?`<td><input type="checkbox" name="bill-order" value="${o.id}" ${b||o.mode!=='credit'?'disabled':''} onchange="selectionTotal()" aria-label="${o.id}"></td>`:''}<td><a class="link" href="#order/${o.id}">${o.id}</a><br><small class="muted">${o.date}</small></td><td>${settlementName(o)}</td><td>${money(o.amount)}</td><td>${o.mode==='single'?'—':b?'已出账':'未出账'}</td><td>${billLink(o)}</td><td><span class="badge">${settlementState(o)}</span></td></tr>`}).join('')};
// Existing billing view consumes credit-only records; the order view consumes both modes.
const previousPayments=payments;payments=function(params=new URLSearchParams()){
 const oldEligible=eligibleOrders;let view=params.get('view')||'bills';
 eligibleOrders=()=>orders.filter(o=>o.mode==='credit'&&o.confirmed);
 let html=previousPayments(params);eligibleOrders=oldEligible;
 if(view==='orders'){
 let filter=params.get('filter')||'all';let list=oldEligible().filter(o=>filter==='all'||filter==='unbilled'&&o.mode==='credit'&&!billFor(o.id)||filter==='billed'&&o.mode==='credit'&&!!billFor(o.id)||filter==='settled'&&settlementState(o)==='已结清'||filter==='unsettled'&&settlementState(o)!=='已结清');
 html=html.replace(/<tbody>[\s\S]*?<\/tbody>/,`<tbody>${orderSettlementRows(list)}</tbody>`).replace('<th>关联账单</th>','<th>结算记录</th>');
 }
 return html;
};
const previousCheckout=checkout;checkout=function(){return previousCheckout().replace('提交订单后生成独立账单，线下付款核对通过后进入待确认。','提交订单后按订单金额转账并上传凭证，核对通过后进入待确认。')};
const previousSummary=summary;summary=function(button){return previousSummary(button).replace('订单确认后核算','另行结算').replace('各款独立享受阶梯价格。配送费用由客户经理确认后计入应付金额。','各款独立享受阶梯价格。当前金额为商品款，运费另行结算。')};
submitOrder=function(e){e.preventDefault();if(!validCart())return;let f=new FormData(e.target);['company','name','phone','email','address'].forEach(k=>profile[k]=f.get(k));save('profile',profile);let date=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'}),mode=profile.mode||'credit',o={id:'EM'+Date.now().toString().slice(-10),date,items:structuredClone(cart),amount:sum(),mode,status:mode==='credit'?'待确认':'待付款',paymentStatus:mode==='single'?'待付款':null,confirmed:false,note:f.get('note'),address:{...profile},history:[{date,text:'订单提交'},{date,text:'进入待付款'},...(mode==='credit'?[{date,text:'账期资格自动完成待付款步骤，进入待确认'}]:[])]};orders.unshift(o);storeBusiness();cart=[];persist();location.hash='success/'+o.id};
function canConvert(o){return o.mode==='single'&&o.status==='待付款'&&o.paymentStatus!=='待核对'&&o.paymentStatus!=='已结清'&&profile.creditEnabled}
function confirmCredit(id){let o=orders.find(o=>o.id===id);if(!canConvert(o))return;modal('转为账期结算',`<p>${id}</p><div class="summary-line"><span>商品金额</span><b>${money(o.amount)}</b></div><p>转为账期结算后，本次无需先付款，款项按约定账期结算。</p><p class="muted">订单确认后计入未出账明细。</p><button class="btn full" onclick="convertCredit('${id}')">确认转换</button>`)}
function convertCredit(id){let o=orders.find(o=>o.id===id);if(!canConvert(o))return;o.mode='credit';o.status='待确认';o.paymentStatus=null;o.history.push({date:new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'}),text:'转为账期结算；待付款步骤自动完成，进入待确认'});storeBusiness();closeModal();render();toast('已转为账期结算')}
function paymentRecords(o){let r=o.paymentReceipt;return `<div class="panel"><h2>订单付款记录</h2>${r?`<p>付款金额：${money(o.amount)}</p><p>转账流水号：${esc(r.ref)}</p><p>付款凭证：${esc(r.name)}</p><p>提交时间：${r.date}</p><p>${o.paymentStatus==='已结清'?'核对通过 · '+r.review:'凭证已提交，等待核对'}</p>`:'<p class="muted">尚未提交付款凭证</p>'}</div>`}
const previousOrderDetail=orderDetail;orderDetail=function(id){let o=orders.find(o=>o.id===id);if(!o)return emptyPage();let html=previousOrderDetail(id),b=billFor(id);
 let message=o.status==='待付款'?(o.paymentStatus==='待核对'?'付款凭证已提交，等待核对':'付款核对通过后进入订单确认'):o.status==='待确认'?'等待确认商品及交付安排':o.status==='备货中'?'正在备货，尚未发货':'等待安排发货';
 html=html.replace('等待安排发货',message);
 let action='';
 if(o.mode==='single'){
  if(o.status==='待付款')action=o.paymentStatus==='待核对'?'<p class="notice">付款凭证已提交，等待核对</p>':`<button class="btn full" onclick="orderPayment('${id}')">去付款</button>${canConvert(o)?`<button class="btn light full" style="margin-top:12px" onclick="confirmCredit('${id}')">转为账期结算</button>`:''}`;
  else action='<p class="muted">按单结算 · 已结清</p>';
  html=html.replace('<div class="panel"><h2>订单记录</h2>',paymentRecords(o)+'<div class="panel"><h2>订单记录</h2>');
 }else action=b?`<a class="btn full" href="#bill/${b.id}">查看关联账单</a>`:o.confirmed?'<a class="btn full" href="#account?tab=payments&view=unbilled">查看未出账明细</a>':'<p class="muted">订单确认后计入应付明细</p>';
 let holder=document.createElement('div');holder.innerHTML=html;holder.querySelectorAll('aside a.btn.full').forEach(el=>{if(['查看关联账单','查看结算明细'].includes(el.textContent))el.outerHTML=action});html=holder.innerHTML;
 return html;
};
function orderPayment(id){let o=orders.find(o=>o.id===id);if(o.mode!=='single'||o.status!=='待付款'||o.paymentStatus==='待核对')return;modal('订单付款',`<form onsubmit="submitOrderReceipt(event,'${id}')"><p>${id}</p><div class="summary-line total"><span>应付商品款</span><b>${money(o.amount)}</b></div><p>收款账户：广州逸动服饰有限公司</p><p>开户银行：中国银行广州分行</p><p>账号：6217 8800 2600 0018</p><p class="hint">运费另行结算，请按订单商品款全额转账。</p>${field('转账流水号','ref','')}<label class="field">付款凭证<input type="file" name="receipt" required accept="image/png,image/jpeg,application/pdf"></label><p class="hint">支持 JPG、PNG、PDF，单个文件不超过 10MB。</p><button class="btn full" type="submit">提交核对</button></form>`)}
function submitOrderReceipt(e,id){e.preventDefault();let o=orders.find(o=>o.id===id);if(o.mode!=='single'||o.status!=='待付款'||o.paymentStatus==='待核对')return;let f=new FormData(e.target),file=f.get('receipt');if(file.size>10485760)return toast('文件超过 10MB，请重新选择');o.paymentReceipt={name:file.name,ref:f.get('ref'),date:new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'})};o.paymentStatus='待核对';storeBusiness();closeModal();render();toast('凭证已提交，等待核对')}
Object.assign(EN,{'订单付款记录':'Order Payment Records','结算记录':'Settlement Record','转为账期结算':'Switch to Periodic Settlement','确认转换':'Confirm Switch','已转为账期结算':'Switched to periodic settlement','去付款':'Make Payment','订单付款':'Order Payment','应付商品款':'Merchandise Payable','另行结算':'Settled Separately','当前金额为商品款，运费另行结算。':'Merchandise only. Shipping is settled separately.','各款独立享受阶梯价格。当前金额为商品款，运费另行结算。':'Volume pricing applies per style. Merchandise only; shipping is settled separately.','付款核对通过后进入订单确认':'Order confirmation follows payment verification','等待确认商品及交付安排':'Awaiting confirmation of items and delivery','正在备货，尚未发货':'Preparing your order; not yet shipped','订单确认后计入应付明细':'Added to payables after order confirmation','查看未出账明细':'View Unbilled Orders','转为账期结算后，本次无需先付款，款项按约定账期结算。':'No upfront payment is required after switching. Payment follows the agreed billing cycle.','运费另行结算，请按订单商品款全额转账。':'Shipping is settled separately. Transfer the full merchandise amount.','转为账期结算；待付款步骤自动完成，进入待确认':'Switched to periodic settlement; payment step completed automatically, awaiting confirmation','提交订单后按订单金额转账并上传凭证，核对通过后进入待确认。':'Transfer the order amount and upload your receipt. Verification moves your order to confirmation.','付款金额：':'Payment amount: '});
render();
