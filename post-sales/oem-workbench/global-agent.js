'use strict';

const agentPanel = document.querySelector('#global-agent');
const agentLauncher = document.querySelector('#agent-launcher');
const agentMessages = document.querySelector('#agent-messages');
const agentJumpLatest = document.querySelector('#agent-jump-latest');
const agentQuery = document.querySelector('#global-query');
const agentQuestions = ['现在还差哪些辅料没有到？', '哪些样衣还没得到客户确认？', '哪些项目交期已经逾期？', '各供应商有哪些材料待到货？'];
state.agentHistory = Array.isArray(state.agentHistory) ? state.agentHistory.slice(-20) : [];
let agentReturnFocus = null;

function setAgentOpen(open) {
  agentPanel.hidden = !open;
  agentLauncher.setAttribute('aria-expanded', String(open));
  if (open) {
    agentReturnFocus = document.activeElement;
    renderAgentHistory();
    agentQuery.focus();
  } else {
    (agentReturnFocus?.isConnected ? agentReturnFocus : agentLauncher).focus();
  }
}

function renderAgentHistory() {
  const history = state.agentHistory;
  agentMessages.innerHTML = history.length ? history.map(agentTurnMarkup).join('') : `<div class="agent-welcome"><h3>查资料、看进度、汇总缺项</h3><div class="agent-suggestions">${agentQuestions.map(query => `<button data-agent-question="${e(query)}">${e(query)}</button>`).join('')}</div><p>可连续追问“只看辅料”“按供应商汇总”。</p></div>`;
  anchorLatestTurn();
}

function agentTurnMarkup(message) {
  return `<div class="agent-turn">
    <div class="agent-message agent-message-user">
      <span class="agent-avatar" aria-hidden="true">我</span>
      <div class="agent-bubble agent-question typeset typeset-chat"><span class="sr-only">我：</span>${e(message.query)}</div>
    </div>
    <article class="agent-message agent-response" aria-label="AI 助手回复">
      <span class="agent-avatar" aria-hidden="true">AI</span>
      <div class="agent-message-content">
      <div class="agent-bubble typeset typeset-chat">
      <p class="agent-answer-summary">${e(message.answer.summary)}</p>
      ${message.answer.rows.length ? `<div class="agent-table-scroll"><table class="agent-table"><thead><tr>${message.answer.columns.map(column => `<th>${e(column)}</th>`).join('')}<th>来源</th></tr></thead><tbody>${message.answer.rows.map(row => `<tr>${row.cells.map(cell => `<td>${e(cell)}</td>`).join('')}<td><a class="agent-source" href="#order/${e(row.orderId)}" title="${e(row.orderId)}">查看项目</a>${row.materialId ? `<button class="agent-receipt" data-receipt-order="${e(row.orderId)}" data-material="${e(row.materialId)}">记录到料</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : ''}
      ${message.answer.notes.map(note => `<p class="agent-answer-note">${e(note)}</p>`).join('')}
      </div>
      <time>${timeLabel(message.at)} · 查询时的数据</time>
      </div>
    </article>
  </div>`;
}

function anchorLatestTurn() {
  const turn = agentMessages.querySelector('.agent-turn:last-child');
  if (turn) agentMessages.scrollTop = turn.offsetTop - turn.parentElement.firstElementChild.offsetTop;
  updateAgentScrollButton();
}

function updateAgentScrollButton() {
  const remaining = agentMessages.scrollHeight - agentMessages.scrollTop - agentMessages.clientHeight;
  const caughtUp = remaining <= 12;
  if (caughtUp && document.activeElement === agentJumpLatest) agentMessages.focus({ preventScroll: true });
  agentJumpLatest.hidden = caughtUp;
}

function parseGlobalQuestion(query) {
  const previous = state.agentHistory.at(-1)?.context;
  const followup = /只看|只查|那|这些|其中|按|还有|分别|这家|这个客户|呢|再查/.test(query);
  let intent = '';
  if (/到货|到料|没到|未到|没来|缺料|缺货|缺哪些|还差|采购|供货|交料/.test(query)) intent = 'materials';
  else if (/确认|打样|样衣.*进度/.test(query)) intent = 'samples';
  else if (/交期|逾期|延期|赶不上|延误|超期/.test(query)) intent = 'due';
  else if (/欠款|回款|结款|应收|未收|尾款/.test(query)) intent = 'payments';
  if (!intent && followup && previous) intent = previous.intent;
  let category = /辅料|拉链|纽扣|胸标|织带|松紧/.test(query) ? '辅料' : /面料|布料/.test(query) ? '面料' : '';
  if (!category && followup && !/所有|全部|全站/.test(query)) category = previous?.category || '';
  const names = [...new Set([
    ...state.orders.flatMap(order => [order.customer, order.factory, ...order.bom.map(item => item.supplier)]),
    ...state.assets.filter(asset => ['客户', '供应商'].includes(asset.category)).map(asset => asset.name)
  ].filter(Boolean))];
  let entity = names.sort((left, right) => right.length - left.length).find(name => query.includes(name)) || '';
  if (!entity && followup && !/所有|全部|全站/.test(query)) entity = previous?.entity || '';
  const groupSupplier = /按供应商|供应商汇总|供应商统计|各供应商|每.*供应商/.test(query);
  return { intent: intent || 'search', category, entity, groupSupplier };
}

function matchesEntity(order, entity) {
  return !entity || order.customer === entity || order.factory === entity || order.bom.some(item => item.supplier === entity);
}

function collectMaterialRows(context) {
  const active = state.orders.filter(order => order.kind === 'sample' ? !order.paused && !taskCompleted(order, 'final') : !order.tasks.payment);
  const rows = [];
  let missingBOM = 0;
  let complete = 0;
  let checked = 0;
  for (const order of active.filter(order => matchesEntity(order, context.entity))) {
    if (!order.bom.length) { missingBOM += 1; continue; }
    for (const item of order.bom) {
      if (context.category && item.category !== context.category) continue;
      if (context.entity && order.customer !== context.entity && item.supplier !== context.entity) continue;
      checked += 1;
      const receipt = order.materialReceipts?.[item.id];
      // Sample material demand requires its own quantity. Bulk demand uses this order's BOM.
      const calculated = order.kind === 'production' && Number(item.amount) > 0 ? Number(item.amount) * order.quantity : null;
      const required = receipt?.needsReview ? null : receipt?.required ?? calculated;
      const arrived = receipt?.needsReview ? null : receipt?.arrived ?? null;
      const known = required !== null && arrived !== null;
      const gap = known ? Math.max(0, required - arrived) : null;
      if (known && gap === 0) { complete += 1; continue; }
      const overallReady = order.kind === 'sample' ? order.tasks.materials : order.tasks.bulk;
      const status = known ? (arrived > 0 ? '部分到料' : '未到料') : overallReady ? '整体已确认，明细待核对' : '到料情况待确认';
      const quantity = value => value === null ? '待确认' : `${money(value)} ${item.unit}`;
      rows.push({ orderId: order.id, materialId: item.id, supplier: item.supplier || '供应商待确认', gap, unit: item.unit, known,
        cells: [order.name, item.name, quantity(required), quantity(arrived), quantity(gap), item.supplier || '待确认', receipt?.expected ? dateLabel(receipt.expected) : '待确认', receipt?.owner || '主管（具体人员待确认）', status] });
    }
  }
  return { rows, missingBOM, complete, checked, activeCount: active.filter(order => matchesEntity(order, context.entity)).length };
}

function answerGlobalQuestion(query, context) {
  const scope = context.entity ? `与“${context.entity}”相关的 ` : '全站 ';
  const orders = state.orders.filter(order => matchesEntity(order, context.entity));
  const answer = { summary: '', columns: [], rows: [], notes: [] };
  if (context.intent === 'materials') {
    const result = collectMaterialRows(context);
    const definite = result.rows.filter(row => row.known).length;
    answer.summary = `${scope}${result.activeCount} 个进行中项目中，检查了 ${result.checked} 条${context.category || '面辅料'}记录。${definite} 项存在明确缺口，${result.rows.length - definite} 项到料明细待确认。`;
    answer.columns = ['项目', '材料', '需求', '已到', '缺口', '供应商', '预计到货', '负责人', '状态'];
    answer.rows = result.rows;
    if (context.groupSupplier) {
      const groups = new Map();
      for (const row of result.rows) {
        if (!groups.has(row.supplier)) groups.set(row.supplier, []);
        groups.get(row.supplier).push(row);
      }
      answer.columns = ['供应商', '项目 / 材料', '缺口', '状态'];
      answer.rows = [...groups.entries()].flatMap(([supplier, rows]) => rows.map(row => ({ ...row, cells: [supplier, `${row.cells[0]} / ${row.cells[1]}`, row.cells[4], row.cells[8]] })));
    }
    answer.notes.push(`已完整到料 ${result.complete} 项。缺少 BOM 的项目 ${result.missingBOM} 个，待补充后纳入材料明细统计。`);
    answer.notes.push('需求按本次生产数量 × BOM 单件用量计算。样衣需求单独记录。不同材料和单位分别展示。');
    if (result.rows.length) answer.notes.push('可在来源旁记录实际到料数量，再问一次更新统计。');
  } else if (context.intent === 'samples') {
    const samples = orders.filter(order => order.kind === 'sample' && !order.paused && !order.tasks.customer);
    answer.summary = `${scope}有 ${samples.length} 个样衣项目尚未记录客户确认。`;
    answer.columns = ['样衣', '客户', '当前环节', '确认状态', '打样交期'];
    answer.rows = samples.map(order => ({ orderId: order.id, cells: [order.name, order.customer, statusOf(order), taskCompleted(order, 'sample') ? '待客户确认' : '待制作产前样', order.due ? dateLabel(order.due) : '待定'] }));
    answer.notes.push('范围包含报价及打样中的样衣，结果依据已记录的客户确认状态。');
  } else if (context.intent === 'due') {
    const active = orders.filter(order => order.kind === 'sample' ? statusOf(order) === '打样中' : !order.tasks.payment);
    const today = localDate();
    const cutoff = localDate(3);
    answer.columns = ['项目', '类型', '交期', '进展', '交期提示'];
    answer.rows = active.filter(order => order.due && order.due <= cutoff).map(order => ({ orderId: order.id, cells: [order.name, subjectOf(order), dateLabel(order.due), statusOf(order), order.due < today ? '交期已过，完成情况待核对' : '未来三天内到期'] }));
    answer.summary = `${scope}有 ${answer.rows.length} 个进行中项目已过交期或未来三天内到期。`;
    answer.notes.push(`截至 ${dateLabel(today)}。另有 ${active.filter(order => !order.due).length} 个进行中项目尚未填写交期。`);
    answer.notes.push('交期提示依据日期和当前状态，实际延期情况需结合生产反馈确认。');
  } else if (context.intent === 'payments') {
    const production = orders.filter(order => order.kind === 'production');
    answer.columns = ['生产订单', '客户', '应收', '已收', '待收'];
    let total = 0;
    for (const order of production) {
      const due = Math.max(0, order.quantity * order.quote - order.received);
      if (due <= 0) continue;
      total += due;
      answer.rows.push({ orderId: order.id, cells: [order.name, order.customer, `¥${money(order.quantity * order.quote)}`, `¥${money(order.received)}`, `¥${money(due)}`] });
    }
    answer.summary = `${scope}${answer.rows.length} 个生产订单存在待收金额，合计 ¥${money(total)}。`;
    answer.notes.push('依据成交单价、生产数量与累计收款计算。账期信息待补充，待收金额包含尚未到付款期的款项。');
  } else {
    const terms = query.replace(/[？?，,。！!]/g, '').replace(/帮我|查一下|查找|查询|搜索|找一下|有哪些|以前|历史|做过|样衣|客户|资料/g, ' ').split(/\s+/).filter(term => term.length >= 2);
    const matches = orders.filter(order => {
      const text = [order.customer, order.name, order.id, order.process, order.pattern, ...order.records.map(record => record.text), ...order.bom.flatMap(item => [item.name, item.supplier, item.spec])].join(' ');
      return context.entity || terms.some(term => text.toLowerCase().includes(term.toLowerCase()));
    });
    answer.summary = matches.length ? `在全站项目及其资料中找到 ${matches.length} 个相关项目。` : '当前模拟检索未找到匹配结果。可以补充客户、供应商或材料名称，或询问到料、样衣确认、交期和回款。';
    answer.columns = ['项目', '客户', '类型', '状态'];
    answer.rows = matches.map(order => ({ orderId: order.id, cells: [order.name, order.customer, subjectOf(order), statusOf(order)] }));
    answer.notes.push('检索范围包含样衣、生产订单、工艺、版型、BOM 和沟通文字。图片与附件正文待接入识别。');
  }
  answer.notes.push('语义理解由本地规则模拟，统计读取当前浏览器全站数据。');
  return answer;
}

function submitGlobalQuestion(query) {
  const text = query.trim();
  if (!text) return;
  const context = parseGlobalQuestion(text);
  const message = { query: text, context, answer: answerGlobalQuestion(text, context), at: now() };
  state.agentHistory.push(message);
  state.agentHistory = state.agentHistory.slice(-20);
  save();
  agentQuery.value = '';
  agentMessages.querySelector('.agent-welcome')?.remove();
  agentMessages.insertAdjacentHTML('beforeend', agentTurnMarkup(message));
  if (agentMessages.children.length > state.agentHistory.length) agentMessages.firstElementChild.remove();
  anchorLatestTurn();
  agentQuery.focus({ preventScroll: true });
}

function editMaterialReceipt(orderId, materialId) {
  const order = state.orders.find(item => item.id === orderId);
  const item = order?.bom.find(material => material.id === materialId);
  if (!item) { showAlert('材料记录已更新，请重新查询。'); return; }
  if (!requireEmployee()) return;
  const receipt = order.materialReceipts?.[item.id];
  const required = receipt?.required ?? (order.kind === 'production' && Number(item.amount) > 0 ? Number(item.amount) * order.quantity : '');
  openModal('记录材料到料', `<div class="source-note">${e(order.name)} · ${e(item.name)}\n${e(item.supplier || '供应商待确认')} · 单位 ${e(item.unit)}</div><div class="form-grid"><label class="field">需求数量<input name="required" type="number" min="0.0001" step="any" required value="${e(required)}"></label><label class="field">累计已到数量<input name="arrived" type="number" min="0" step="any" required value="${e(receipt?.arrived ?? '')}"></label><label class="field">预计到货（选填）<input name="expected" type="date" value="${e(receipt?.expected || '')}"></label><label class="field">负责人（选填）<input name="owner" maxlength="80" value="${e(receipt?.owner || '')}"></label><label class="field full">到料依据<input name="note" required maxlength="1000" placeholder="送货单、采购反馈或微信确认记录"></label></div>`, '保存到料记录', form => {
    order.materialReceipts ||= {};
    order.materialReceipts[item.id] = { required: Number(form.get('required')), arrived: Number(form.get('arrived')), expected: form.get('expected'), owner: form.get('owner').trim(), ...recordActor(), at: now() };
    const note = `${item.name} · 需求 ${form.get('required')} ${item.unit}，累计已到 ${form.get('arrived')} ${item.unit}\n${form.get('note').trim()}`;
    order.records.push({ id: uid('record'), type: '采购到料', text: note, ...recordActor(), at: now(), files: [] });
    log(order, note);
    const saved = save();
    modal.close(); render();
    if (saved) showAlert('到料记录已保存，可重新提问查看最新统计', 'success');
    else showAlert('浏览器存储空间不足，本次修改仅保留在当前页面。', 'error');
  });
}

agentLauncher.onclick = () => setAgentOpen(agentPanel.hidden);
agentMessages.addEventListener('scroll', updateAgentScrollButton, { passive: true });
new ResizeObserver(updateAgentScrollButton).observe(agentMessages);
agentJumpLatest.onclick = () => agentMessages.scrollTo({
  top: agentMessages.scrollHeight,
  behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
});
document.querySelector('#agent-close').onclick = () => setAgentOpen(false);
document.querySelector('#agent-form').onsubmit = event => { event.preventDefault(); submitGlobalQuestion(agentQuery.value); };
agentQuery.onkeydown = event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); submitGlobalQuestion(agentQuery.value); }
};
agentPanel.addEventListener('keydown', event => {
  if (event.key === 'Escape') { setAgentOpen(false); return; }
  if (event.key !== 'Tab' || window.innerWidth > 760) return;
  const focusable = [...agentPanel.querySelectorAll('button:not([hidden]), a, textarea, [tabindex="0"]')];
  const first = focusable[0];
  const last = focusable.at(-1);
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});
agentMessages.addEventListener('click', event => {
  const question = event.target.closest('[data-agent-question]');
  if (question) submitGlobalQuestion(question.dataset.agentQuestion);
  const receipt = event.target.closest('[data-receipt-order]');
  if (receipt) editMaterialReceipt(receipt.dataset.receiptOrder, receipt.dataset.material);
  if (event.target.closest('.agent-source')) setAgentOpen(false);
});
