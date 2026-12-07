import { useState } from 'react';
import { Check, Clock3, FlaskConical, ShieldCheck, ChevronDown } from 'lucide-react';

const words = {
  '创新精细化工': 'Chuangxin Fine Chemical', '订单进度查询': 'Order tracking', '订单状态': 'Order status',
  '生产进度': 'Production progress', '下单日期': 'Order date', '交货日期': 'Delivery date', '最新进展': 'Latest update',
  '待审核': 'Pending review', '待生产': 'Awaiting production', '生产中': 'In production', '已完成': 'Completed',
  '进行中': 'In progress', '待开始': 'Not started', '合格': 'Passed', '待复检': 'Reinspection required', '不合格': 'Failed',
  '订单审核': 'Order review', '原料备料': 'Material preparation', '染色生产': 'Dyeing', '定型整理': 'Heat setting & finishing',
  '成品质检': 'Quality inspection', '成品入库': 'Finished goods storage', '保存质检报告后自动完成': 'Completed automatically when an inspection report is saved',
  '核对客户要求、价格与交期': 'Verify customer requirements, price and delivery date',
  '原料齐套并完成领料': 'Prepare and issue materials', '按色号和工艺卡完成染色': 'Dye according to the colour reference and process sheet',
  '完成定型及后整理工艺': 'Complete heat setting and finishing', '称重、打卷、贴标并入库': 'Weigh, roll, label and store finished goods',
  '合同与色卡已确认': 'Contract and colour reference confirmed', '棉纱与氨纶已领料': 'Cotton yarn and spandex issued',
  '已完成 2,100kg，预计明日完成': '2,100 kg completed; expected to finish tomorrow', '客户已回签': 'Customer confirmation received',
  '订单已确认': 'Order confirmed', '已备料': 'Materials prepared', '三个色号全部完成': 'All three colours completed',
  '已定型': 'Heat setting completed', '抽检合格': 'Sampling inspection passed', '已入库 2,608kg': '2,608 kg stored',
  '质检报告': 'Inspection reports', '查看报告': 'View report', '收起报告': 'Collapse report', '暂无质检报告': 'No inspection reports yet',
  '质检完成后，报告将在这里展示。': 'Reports will appear here after inspection.', '检验结论': 'Result', '检验日期': 'Inspection date',
  '质检员': 'Inspector', '检验批次': 'Batch', '抽检数量（匹）': 'Sample size (rolls)', '实测克重': 'Fabric weight',
  '实测幅宽': 'Fabric width', '色差等级': 'Colour difference grade', '缩水率': 'Shrinkage', '外观情况': 'Appearance',
  '质量问题': 'Quality issues', '处置措施': 'Disposition', '备注': 'Notes', '订单明细': 'Order items', '当前业务员': 'Sales representative',
  '联系业务员': 'Contact sales', '数据由广东创新精细化工提供': 'Provided by Guangdong Chuangxin Fine Chemical',
  '无': 'None', '轻微折痕': 'Minor crease marks', '色花': 'Uneven colour', '缺纱': 'Missing yarn', '破洞': 'Holes',
  '正常入库': 'Release for storage', '回车重新定型': 'Reprocess through heat setting',
  '2匹布面有轻微折痕': 'Minor crease marks on 2 rolls', '符合客户确认标准。': 'Meets the customer-approved specification.',
  '待整理完成后复检。': 'Reinspect after finishing.', '40S精梳棉单面布': '40S combed cotton single jersey',
  '32S棉氨罗纹': '32S cotton spandex rib', '双面空气层': 'Double-knit spacer fabric', '锦氨涼感布': 'Cooling nylon spandex fabric',
  '藏青': 'Navy', '冰川灰': 'Glacier grey', '花灰/黑/本白': 'Heather grey / Black / Natural white', '芥末绿': 'Mustard green',
  '广州辰尚服饰有限公司': 'Guangzhou Chenshang Apparel Co., Ltd.', '东莞市逸动体育用品有限公司': 'Dongguan Yidong Sporting Goods Co., Ltd.',
  '佛山锦瑟纺织品有限公司': 'Foshan Jinse Textiles Co., Ltd.', '王雅琴': 'Wang Yaqin', '苏敏': 'Su Min', '李志强': 'Li Zhiqiang',
  '未找到订单': 'Order not found', '请联系业务员确认分享链接。': 'Please contact your sales representative to check the link.',
};

export default function SharedOrderPage({ order, nodes, inspections, employees }) {
  const [language, setLanguage] = useState(() => localStorage.getItem('cx-share-language') || 'zh');
  const [expanded, setExpanded] = useState(false);
  const [openReport, setOpenReport] = useState(null);
  const english = language === 'en';
  const t = (text) => {
    if (!text) return '—';
    if (!english) return text;
    if (words[text]) return words[text];
    if (text.startsWith('质检报告已登记 · ')) return `Inspection report recorded · ${t(text.split(' · ')[1])}`;
    if (/^[\d-]+级$/.test(text)) return `Grade ${text.replace('级', '')}`;
    if (text === '3级以下') return 'Below grade 3';
    return text;
  };
  const changeLanguage = (value) => { setLanguage(value); localStorage.setItem('cx-share-language', value); };
  const badge = (value) => <span className={`status status-${['已完成', '合格', '生产中'].includes(value) ? 'success' : value === '不合格' ? 'danger' : 'warning'}`}><i />{t(value)}</span>;
  const ordered = nodes.filter((node) => node.enabled).sort((a, b) => a.order - b.order);
  const reports = inspections.filter((report) => report.orderId === order?.id).sort((a, b) => (b.updatedAt || b.date).localeCompare(a.updatedAt || a.date));
  const done = ordered.filter((node) => order?.progress.some((record) => record.nodeId === node.id && record.status === '已完成')).length;
  const percent = ordered.length ? Math.round(done / ordered.length * 100) : 0;
  const latest = order && [...order.progress].sort((a, b) => b.time.localeCompare(a.time))[0];
  const salesperson = employees.find((employee) => employee.name === order?.salesperson);
  return <div className="h5-page" lang={english ? 'en' : 'zh-CN'}>
    <header className="h5-header"><div className="h5-brand"><span><FlaskConical size={20} /></span><div><strong>{t('创新精细化工')}</strong><small>{t('订单进度查询')}</small></div></div><div className="language-switch" aria-label="Language / 语言"><button aria-pressed={!english} onClick={() => changeLanguage('zh')}>中文</button><button aria-pressed={english} onClick={() => changeLanguage('en')}>EN</button></div></header>
    {!order ? <main className="h5-main"><h2>{t('未找到订单')}</h2><p>{t('请联系业务员确认分享链接。')}</p></main> : <main className="h5-main">
      <section className="h5-order-card"><div className="h5-status"><span>{t('订单状态')}</span>{badge(order.status)}</div><h1>{order.id}</h1><p>{t(order.customer)}</p><div className="h5-progress-label"><span>{t('生产进度')}</span><strong>{percent}%</strong></div><div className="h5-progress-bar"><i style={{ width: `${percent}%` }} /></div><small>{english ? `${done} of ${ordered.length} stages completed` : `已完成 ${done} / ${ordered.length} 个节点`}</small><div className="h5-dates"><div><span>{t('下单日期')}<strong>{order.orderDate}</strong></span></div><div><span>{t('交货日期')}<strong>{order.deliveryDate}</strong></span></div></div></section>
      {latest && <section className="h5-latest"><div><span className="pulse" /><strong>{t('最新进展')}</strong><small>{latest.time}</small></div><h3>{t(latest.node)} · {t(latest.status)}</h3><p>{t(latest.note)}</p></section>}
      <section className="h5-section h5-reports"><h2>{t('质检报告')} <small>{reports.length}</small></h2>{!reports.length ? <div className="report-empty"><strong>{t('暂无质检报告')}</strong><p>{t('质检完成后，报告将在这里展示。')}</p></div> : reports.map((report) => <article className="report-card" key={report.id}>
        <header><strong>{report.id}</strong>{badge(report.result)}</header><p>{t('检验批次')}: {report.batch} · {report.date}</p><button className="report-toggle" aria-expanded={openReport === report.id} onClick={() => setOpenReport(openReport === report.id ? null : report.id)}>{t(openReport === report.id ? '收起报告' : '查看报告')}<ChevronDown size={16} /></button>
        {openReport === report.id && <div className="report-details"><dl>{[['检验结论', report.result], ['检验日期', report.date], ['质检员', report.inspector], ['检验批次', report.batch], ['抽检数量（匹）', String(report.sampleQty)], ['实测克重', report.weight], ['实测幅宽', report.width], ['色差等级', report.colorGrade], ['缩水率', report.shrinkage], ['外观情况', report.appearance]].map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd>{t(value)}</dd></div>)}</dl>{[['质量问题', report.issues], ['处置措施', report.action], ['备注', report.remark]].map(([label, value]) => <section key={label}><strong>{t(label)}</strong><p>{t(value)}</p></section>)}</div>}
      </article>)}</section>
      <section className="h5-section"><h2>{t('生产进度')}</h2><div className="h5-timeline">{ordered.map((node, index) => { const record = order.progress.find((p) => p.nodeId === node.id); const state = record?.status === '已完成' ? 'done' : record ? 'active' : 'pending'; return <div className={`h5-step ${state}`} key={node.id}><div className="h5-step-rail"><span>{state === 'done' ? <Check size={14} /> : state === 'active' ? <Clock3 size={14} /> : node.order}</span>{index < ordered.length - 1 && <i />}</div><div><header><strong>{english ? node.nameEn || t(node.name) : node.name}</strong><span>{t(record?.status || '待开始')}</span></header><p>{record ? english ? record.noteEn || t(record.note) : record.note : english ? node.descriptionEn || t(node.description) : node.description}</p>{record && <small>{record.time}</small>}</div></div>; })}</div></section>
      <section className="h5-section h5-products"><button onClick={() => setExpanded(!expanded)}><strong>{t('订单明细')}</strong><ChevronDown size={19} /></button>{expanded && <div>{order.items.map((item, index) => <article key={index}><span><strong>{t(item.name)}</strong><small>{item.code} · {t(item.color)}</small></span><b>{Number(item.qty).toLocaleString()} {item.unit}</b></article>)}</div>}</section>
      <section className="h5-contact"><div><p>{t('当前业务员')}<strong>{t(order.salesperson)}</strong></p></div>{salesperson && <a href={`tel:${salesperson.phone.replaceAll(' ', '')}`}>{t('联系业务员')}</a>}</section>
      {english && <p className="h5-original-note">Custom names and notes without an English translation are shown in their original language.</p>}
    </main>}
    <footer className="h5-footer"><ShieldCheck size={14} />{t('数据由广东创新精细化工提供')}</footer>
  </div>;
}
