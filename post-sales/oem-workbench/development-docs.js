'use strict';
// Handoff documentation: update alongside behavior changes.
// Only add content explicitly approved by the user for inclusion.
const developmentDocs = [
  {
    "id": "context",
    "group": "01 背景与范围",
    "title": "项目背景与系统边界",
    "status": "",
    "body": [],
    "refs": []
  },
  {
    "id": "roadmap",
    "group": "01 背景与范围",
    "title": "Demo / 1.0 / 2.0 / 3.0 边界",
    "status": "",
    "body": [],
    "refs": []
  },
  {
    "id": "navigation",
    "group": "02 功能逻辑",
    "title": "导航与页面索引",
    "status": "",
    "body": [],
    "refs": []
  },
  {
    "id": "quotation",
    "group": "02 功能逻辑",
    "title": "报价计算与保存",
    "status": "",
    "body": [],
    "refs": []
  },
  {
    "id": "numbering",
    "group": "02 功能逻辑",
    "title": "款式编号生成规则",
    "status": "",
    "body": [],
    "refs": []
  },
  {
    "id": "matrix",
    "group": "02 功能逻辑",
    "title": "颜色 × 尺码数量矩阵",
    "status": "",
    "body": [],
    "refs": []
  },
  {
    "id": "sampling",
    "group": "02 功能逻辑",
    "title": "打样、工艺单与实物样衣",
    "status": "",
    "body": [],
    "refs": []
  },
  {
    "id": "versions",
    "group": "03 数据与引用",
    "title": "确认版 → 大货 → 返单",
    "status": "",
    "body": [],
    "refs": []
  },
  {
    "id": "mapping",
    "group": "03 数据与引用",
    "title": "实体关系与字段映射",
    "status": "",
    "body": [],
    "refs": []
  },
  {
    "id": "purchasing",
    "group": "02 功能逻辑",
    "title": "采购、库存、财务闭环",
    "status": "",
    "body": [],
    "refs": []
  },
  {
    "id": "people",
    "group": "04 协作与权限",
    "title": "职能 → 人员 → 操作记录",
    "status": "",
    "body": [],
    "refs": []
  },
  {
    "id": "ai",
    "group": "05 AI 与自动化",
    "title": "检索、改动清单、预警与算料",
    "status": "",
    "body": [],
    "refs": []
  },
  {
    "id": "engineering",
    "group": "06 技术交接",
    "title": "代码、存储与运行入口",
    "status": "",
    "body": [],
    "refs": []
  },
  {
    "id": "references",
    "group": "06 技术交接",
    "title": "设计与业务来源索引",
    "status": "",
    "body": [],
    "refs": []
  },
  {
    "id": "acceptance",
    "group": "06 技术交接",
    "title": "优先待办与验收索引",
    "status": "",
    "body": [],
    "refs": []
  }
];

function renderDevelopmentDocs() {
  app.innerHTML = `<section class="dev-docs"><aside class="dev-doc-index"><label class="field">检索开发说明<input id="dev-doc-search" type="search" placeholder="搜索功能、字段或逻辑"></label><nav id="dev-doc-nav" aria-label="开发说明索引"></nav></aside><article class="panel dev-doc-article" id="dev-doc-article"></article></section>`;
  workspaceActions.innerHTML = '<button type="button" class="small" id="dev-doc-export">导出交接文档</button>';
  document.querySelector('#dev-doc-export').disabled = !developmentDocs.some(doc => doc.body.length || doc.refs.length);
  let selected = developmentDocs[0].id;
  const paint = query => {
    const matches = developmentDocs.filter(doc => [doc.title, doc.group, ...doc.body, ...doc.refs].join(' ').toLowerCase().includes(query.toLowerCase()));
    if (!matches.some(doc => doc.id === selected)) selected = matches[0]?.id;
    const groups = [...new Set(matches.map(doc => doc.group))];
    app.querySelector('#dev-doc-nav').innerHTML = groups.map(group => `<div class="dev-doc-group"><h3>${e(group)}</h3>${matches.filter(doc => doc.group === group).map(doc => `<button type="button" data-doc="${e(doc.id)}" ${selected === doc.id ? 'aria-current="page"' : ''}>${e(doc.title)}</button>`).join('')}</div>`).join('') || `<p class="muted">${developmentDocs.length ? '没有匹配内容' : '暂无已收录内容'}</p>`;
    const doc = matches.find(doc => doc.id === selected);
    app.querySelector('#dev-doc-article').innerHTML = doc ? `<header><p class="muted">${e(doc.group)}</p><h2>${e(doc.title)}</h2>${doc.status ? `<p class="dev-doc-status">${e(doc.status)}</p>` : ''}</header><div class="dev-doc-body">${doc.body.map(text => `<p>${e(text)}</p>`).join('')}${doc.refs.length ? '<h3>引用与代码入口</h3>' : ''}<ul>${doc.refs.map(ref => `<li>${/^https:\/\//.test(ref) ? `<a href="${e(ref)}" target="_blank" rel="noopener noreferrer">${e(ref)}</a>` : e(ref)}</li>`).join('')}</ul></div>` : `<div class="panel-body">${developmentDocs.length ? '换一个关键词试试。' : '开发说明已清空。仅收录你明确要求写入的内容。'}</div>`;
  };
  app.querySelector('#dev-doc-search').oninput = event => paint(event.target.value.trim());
  app.querySelector('#dev-doc-nav').onclick = event => {
    const button = event.target.closest('[data-doc]');
    if (!button) return;
    selected = button.dataset.doc;
    paint(app.querySelector('#dev-doc-search').value.trim());
  };
  document.querySelector('#dev-doc-export').onclick = () => {
    const content = '# 奥拼服饰 · 开发交接说明\n\n更新日期：2026-11-25\n\n' + developmentDocs.map(doc => `## ${doc.group} / ${doc.title}\n\n状态：${doc.status}\n\n${doc.body.join('\n\n')}\n\n引用与代码入口：\n${doc.refs.map(ref => '- ' + ref).join('\n')}`).join('\n\n');
    const url = URL.createObjectURL(new Blob([content], {type:'text/markdown;charset=utf-8'}));
    const link = document.createElement('a'); link.href = url; link.download = '奥拼服饰-开发交接说明.md'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  paint('');
}
