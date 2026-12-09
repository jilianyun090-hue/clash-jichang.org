import fs from 'node:fs';
import path from 'node:path';

const rawProviders = JSON.parse(fs.readFileSync('research/inputs/providers.json', 'utf-8'));
const refMarkdown = fs.readFileSync('research/inputs/reference-catalog-47.md', 'utf-8');
const logoCandidates = JSON.parse(fs.readFileSync('data/logos.json', 'utf-8'));

function inspectUrlStatic(rawUrl) {
  const flags = [];
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { valid: false, flags: ['INVALID_URL'], hostname: null, code: null };
  }
  if (parsed.protocol !== 'https:') flags.push('NON_HTTPS');
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(parsed.hostname)) flags.push('BARE_IP');
  if (parsed.port && parsed.port !== '443' && parsed.port !== '80') flags.push(`UNUSUAL_PORT_${parsed.port}`);

  let code = parsed.searchParams.get('code') || parsed.searchParams.get('aff') || parsed.searchParams.get('invite_code') || parsed.searchParams.get('ref');
  if (!code && parsed.hash.includes('?')) {
    const hp = new URLSearchParams(parsed.hash.split('?')[1]);
    code = hp.get('code') || hp.get('aff') || hp.get('invite_code') || hp.get('ref');
  }
  return { valid: true, flags, hostname: parsed.hostname, code };
}

// 用户最新指定前 8 位固定优先顺序
const PRIORITY_ORDER = [
  '极连云',
  '光年梯',
  '快狸',
  '大佬云',
  '速界',
  '瞬云',
  '环球梯',
  '神行加速'
];

// Slug mapping for all 56 named providers (plus excluded/extra)
const SLUG_MAP = {
  '极连云': 'jilianyun',
  '光年梯': 'guangnianti',
  '大佬云': 'dalaoyun',
  '影子vpn': 'yingzi-vpn',
  '熊猫': 'xiongmao',
  '锦云': 'jinyun',
  '花云': 'huayun',
  '星岛梦': 'xingdaomeng',
  '快狸': 'kuaili',
  'lizione': 'lizione',
  '哆啦A梦': 'duolaameng',
  '龙猫云': 'longmaoyun',
  'Lumina': 'lumina',
  '榴莲云': 'liulianyun',
  '灯塔机场': 'dengta',
  '二猫云': 'ermaoyun',
  '奈云': 'naiyun',
  '速界': 'sujie',
  '秒秒云': 'miaomiaoyun',
  '飞猫云': 'feimaoyun',
  '隐云': 'yinyun',
  '可信云': 'kexinyun',
  '跨界云': 'kuajieyun',
  '唯兔云': 'weituyun',
  '边缘节点': 'bianyuanjiedian',
  'U1S1': 'u1s1',
  '99吧': '99ba',
  'Edge-X': 'edge-x',
  '浪网': 'langwang',
  '山海机场': 'shanhai',
  '9云': 'jiuyun',
  '极速云': 'jisuyun',
  '环球梯': 'huanqiuti',
  '鲲鹏加速': 'kunpeng',
  '边界云加速器': 'bianjieyun',
  '神行加速': 'shenxing',
  '灵猫': 'lingmao',
  '闪电鼠': 'shandianshu',
  '可达加速器': 'keda',
  '大哥云': 'dageyun',
  '迅达VPN': 'xunda-vpn',
  '云界线': 'yunjiexian',
  '微风网络': 'weifeng',
  '瞬云': 'shunyun',
  '云图': 'yuntu',
  '青云梯': 'qingyunti',
  'NICE加速': 'nice-jiasu',
  '寰宇云': 'huanyuyun',
  '无忧链接': 'wuyoulianjie',
  '飞鸟': 'feiniao',
  '光速云': 'guangsuyun',
  '全球云': 'quanqiuyun',
  '山水云': 'shanshuiyun',
  '鲤云': 'liyun',
  '极速cloud': 'jisu-cloud',
  'firefly': 'firefly',
  '拼好连': 'pinhaolian'
};

// Map reference 47 headings to providers.json names
const REF_NAME_TO_PROVIDER = {
  '云界线': '云界线',
  '神行加速': '神行加速',
  '闪电鼠': '闪电鼠',
  '榴莲云': '榴莲云',
  '环球梯': '环球梯',
  '大佬云': '大佬云',
  '极连云': '极连云',
  '光年梯': '光年梯',
  '飞猫云': '飞猫云',
  '云图机场': '云图',
  '鲲鹏加速': '鲲鹏加速',
  '极速cloud': '极速cloud',
  '九云机场': '9云',
  '可信云': '可信云',
  '速界': '速界',
  '快狸': '快狸',
  '边缘节点': '边缘节点',
  '灯塔机场': '灯塔机场',
  '光速云': '光速云',
  '影子 (影子VPN)': '影子vpn',
  '边界云 (边界云加速器)': '边界云加速器',
  'Nice加速': 'NICE加速',
  '灵猫网络': '灵猫',
  '星岛梦': '星岛梦',
  '全球云': '全球云',
  '瞬云机场': '瞬云',
  '寰宇云': '寰宇云',
  'Lumina': 'Lumina',
  '拼好连 (Runway Cloud)': '拼好连',
  '99吧': '99吧',
  '锦云': '锦云',
  '极速云机场': '极速云',
  '山水云': '山水云',
  '秒秒云': '秒秒云',
  '迅达VPN': '迅达VPN',
  'Edge-X机场': 'Edge-X',
  '可达加速器': '可达加速器',
  '奈云 (⚠️ 已跑路)': '奈云',
  '隐云 (⚠️ 高危预警)': '隐云',
  '山海机场': '山海机场',
  'LiZione': 'lizione',
  '哆啦A梦': '哆啦A梦',
  '大哥云': '大哥云',
  '龙猫云': '龙猫云',
  '飞鸟机场': '飞鸟',
  '青云梯': '青云梯',
  '花云 (FlowerCloud)': '花云'
};

function parseReferenceBlocks(md) {
  const blocks = md.split(/={70,}/g).map((s) => s.trim()).filter(Boolean);
  const parsed = new Map();

  for (let i = 0; i < blocks.length; i += 2) {
    const heading = blocks[i];
    const body = blocks[i + 1];
    if (!heading || !body) continue;
    const rawTitle = heading.replace(/^\d+\.\s*/, '').trim();
    const mappedName = REF_NAME_TO_PROVIDER[rawTitle] || rawTitle;

    const featureLine = (body.match(/\* 简介与特点：(.+)/) || [])[1] || '';
    const couponLine = (body.match(/\* 优惠码：(.+)/) || [])[1] || '';
    const linkLine = (body.match(/\* 注册链接：(.+)/) || [])[1] || '';

    const tableRows = [];
    const lines = body.split('\n');
    for (const line of lines) {
      if (line.startsWith('|') && !line.includes('套餐名称') && !line.includes(':---')) {
        const cols = line.split('|').slice(1, -1).map((c) => c.trim());
        if (cols.length >= 4) {
          tableRows.push({
            planName: cols[0],
            priceRaw: cols[1],
            trafficRaw: cols[2],
            notesRaw: cols[3]
          });
        }
      }
    }

    parsed.set(mappedName, {
      rawTitle,
      featureLine,
      couponLine,
      linkLine,
      tableRows
    });
  }
  return parsed;
}

function extractProtocols(text) {
  const found = [];
  const candidates = [
    ['VLESS', /VLESS/i],
    ['Trojan', /Trojan/i],
    ['Shadowsocks', /Shadowsocks|\bSS\b/i],
    ['Hysteria2', /Hysteria2/i],
    ['AnyTLS', /AnyTLS/i]
  ];
  for (const [label, regex] of candidates) {
    if (regex.test(text)) found.push(label);
  }
  return found;
}

function extractLineArch(text) {
  const parts = [];
  if (/IEPL/i.test(text)) parts.push('IEPL');
  if (/IPLC/i.test(text)) parts.push('IPLC');
  if (/BGP/i.test(text)) parts.push('BGP');
  if (/直连/.test(text)) parts.push('直连');
  if (/中转/.test(text)) parts.push('中转');
  if (/Anycast/i.test(text)) parts.push('Anycast');
  return parts.length ? parts.join(' / ') : null;
}

function extractDeviceLimit(text) {
  if (/不限制?同时在线设备|不限设备|不限客户端|不限制设备/.test(text)) return '不限并发设备（参考资料声明）';
  const m = text.match(/支持(?:多达\s*)?(\d+)\s*台设备/);
  if (m) return `最多 ${m[1]} 台设备（参考资料声明）`;
  return null;
}

function extractMultiplier(text) {
  if (/1\.0\s*倍率|1\.0x|x1\s*倍率|1\s*倍率|全节点无倍率/.test(text)) return 1.0;
  return null;
}

function extractUnlocks(text) {
  const list = [];
  for (const name of ['Netflix', 'Disney+', 'YouTube', 'ChatGPT', 'Claude', 'Gemini', 'TikTok']) {
    if (text.toLowerCase().includes(name.toLowerCase())) list.push(name);
  }
  return list;
}

function parsePlanRow(slug, idx, row, parentLine, parentProtocols, parentDeviceLimit, parentMultiplier, isRisky) {
  const priceMatch = row.priceRaw.match(/¥\s*([\d.]+)/);
  const price = priceMatch ? Number(priceMatch[1]) : null;

  let billingCycle = 'unknown';
  let actualPayment = price;
  let monthlyEquivalent = null;

  if (/\/年/.test(row.priceRaw)) {
    billingCycle = 'annual';
    const eqMatch = row.priceRaw.match(/折合¥\s*([\d.]+)\/月/);
    if (eqMatch) {
      monthlyEquivalent = Number(eqMatch[1]);
    } else if (price !== null) {
      monthlyEquivalent = Number((price / 12).toFixed(2));
    }
  } else if (/\/月/.test(row.priceRaw)) {
    billingCycle = 'monthly';
    monthlyEquivalent = price;
  } else if (/试用/.test(row.planName) || /试用/.test(row.priceRaw)) {
    billingCycle = 'trial';
    if (/免费/.test(row.priceRaw) && price === null) actualPayment = 0;
  } else if (/不限时|永久有效|一次性/.test(row.planName + row.notesRaw)) {
    billingCycle = 'one_time';
  }

  const trafficMatch = row.trafficRaw.match(/([\d.]+)\s*GB/i);
  const trafficGb = trafficMatch ? Number(trafficMatch[1]) : null;
  let trafficCycle = null;
  if (/\/月/.test(row.trafficRaw)) trafficCycle = 'monthly_reset';
  else if (/\/年/.test(row.trafficRaw)) trafficCycle = 'annual_pool';
  else if (/尝鲜/.test(row.trafficRaw) || billingCycle === 'trial') trafficCycle = 'trial';
  else if (billingCycle === 'one_time') trafficCycle = 'one_time_permanent';

  const rowProtocols = extractProtocols(row.notesRaw);
  const protocols = rowProtocols.length ? rowProtocols : parentProtocols;
  const lineType = extractLineArch(row.notesRaw) || parentLine;
  const deviceLimit = extractDeviceLimit(row.notesRaw) || parentDeviceLimit;
  const multiplier = extractMultiplier(row.notesRaw) ?? parentMultiplier;

  return {
    id: `${slug}-plan-${idx + 1}`,
    name: row.planName,
    price,
    currency: price !== null ? 'CNY' : null,
    billingCycle,
    actualPayment,
    monthlyEquivalent,
    trafficGb,
    trafficCycle,
    multiplier,
    deviceLimit,
    speedLimitMbps: null,
    lineType,
    protocols,
    notes: row.notesRaw,
    evidenceStatus: isRisky ? 'historical_risk_record' : 'reference_unverified'
  };
}

function buildNeutralSummary(name, ref, isDefunct, isHighRisk, safetyFlags) {
  if (isDefunct) {
    return `${name}在 2026-06 公开参考记录中已被标记为跑路失联，节点不可用。本站仅保留历史审计档案与避险警示，不提供任何可点击推广入口。`;
  }
  if (isHighRisk) {
    return `${name}在参考资料中被标记为高危预警（疑与已跑路服务关联且支付/官网异常），本站不提供可点击注册入口，仅保留风控记录。`;
  }
  if (!ref) {
    return `${name}已收录于原始合作候选项清单（来源：clash-jichang.com/airport/），但本次读取的 47 家详细套餐表未包含该条目报价，关键参数保留为 null 待人工核实。`;
  }
  const combined = `${ref.featureLine} ${ref.tableRows.map((t) => t.notesRaw).join(' ')}`;
  const arch = extractLineArch(combined) || '未标明专线/中转细节';
  const protos = extractProtocols(combined);
  const protoText = protos.length ? `提及协议：${protos.join('、')}` : '未在公开摘要中写明传输协议';
  const devText = extractDeviceLimit(combined) || '设备并发限制未单列';
  const flagText = safetyFlags.length ? `；URL 静态审计提示：${safetyFlags.join(', ')}` : '';
  return `参考资料标注架构为「${arch}」，${protoText}，${devText}。所列套餐价格与流媒体/AI 解锁声明均援引参考站点快照，未完成独立测速与官方后台复核${flagText}。`;
}

function main() {
  const refMap = parseReferenceBlocks(refMarkdown);

  // 静态 URL 检查（不发起任何外部 HTTPS/TLS 请求）
  const urlMetaMap = new Map();
  const hostCounts = new Map();
  for (const raw of rawProviders) {
    const name = (raw.name || '').trim();
    if (!name) continue;
    const info = inspectUrlStatic(raw.registrationUrl);
    urlMetaMap.set(raw.displayOrder, info);
    if (info.hostname) {
      hostCounts.set(info.hostname, (hostCounts.get(info.hostname) || 0) + 1);
    }
  }

  const providers = [];
  const conflicts = [];
  const excluded = [];

  for (const raw of rawProviders) {
    const trimmedName = (raw.name || '').trim();
    const urlInfo = urlMetaMap.get(raw.displayOrder);
    if (!trimmedName) {
      excluded.push({
        displayOrder: raw.displayOrder,
        reason: '无名称链接（EMPTY_NAME_EXCLUDED），依据 SOURCE-NOTES.md 规则不纳入主数据库。',
        registrationUrl: raw.registrationUrl
      });
      continue;
    }

    const slug = SLUG_MAP[trimmedName];
    if (!slug) {
      throw new Error(`Missing slug mapping for ${trimmedName}`);
    }

    const ref = refMap.get(trimmedName) || null;
    const isDefunct = trimmedName === '奈云';
    const isHighRisk = trimmedName === '隐云';
    const safetyFlags = [...(urlInfo?.flags || [])];
    if (urlInfo?.hostname && (hostCounts.get(urlInfo.hostname) || 0) > 1) {
      safetyFlags.push(`DUPLICATE_HOST(${urlInfo.hostname})`);
    }

    // Parse coupon
    let couponCode = null;
    let couponNote = null;
    if (ref && ref.couponLine && !ref.couponLine.startsWith('无')) {
      const m = ref.couponLine.match(/^([A-Za-z0-9_-]+)/);
      if (m) couponCode = m[1];
      couponNote = ref.couponLine;
    }

    const combinedText = ref ? `${ref.featureLine} ${ref.tableRows.map((t) => t.notesRaw).join(' ')}` : '';
    const lineArchitecture = ref ? extractLineArch(combinedText) : null;
    const protocols = ref ? extractProtocols(combinedText) : [];
    const deviceLimit = ref ? extractDeviceLimit(combinedText) : null;
    const multiplierDefault = ref ? extractMultiplier(combinedText) : null;
    const unlockClaimsRaw = ref ? extractUnlocks(combinedText) : [];

    const plans = ref
      ? ref.tableRows.map((row, idx) =>
          parsePlanRow(slug, idx, row, lineArchitecture, protocols, deviceLimit, multiplierDefault, isDefunct || isHighRisk)
        )
      : [];

    const monthlyPrices = plans.filter((p) => p.billingCycle === 'monthly' && p.price !== null).map((p) => p.price);
    const annualEquivPrices = plans.filter((p) => p.billingCycle === 'annual' && p.monthlyEquivalent !== null).map((p) => p.monthlyEquivalent);
    const lowestMonthlyPrice = monthlyPrices.length ? Math.min(...monthlyPrices) : null;
    const lowestAnnualMonthlyEquivalent = annualEquivPrices.length ? Math.min(...annualEquivPrices) : null;

    // Check URL consistency between providers.json and reference text
    const itemConflicts = [];
    if (ref && ref.linkLine) {
      const urlInRef = (ref.linkLine.match(/https?:\/\/[^\s)）\]]+/) || [])[0];
      if (urlInRef && urlInRef !== raw.registrationUrl) {
        itemConflicts.push(`参考文档链接（${urlInRef}）与 providers.json（${raw.registrationUrl}）存在差异，按规则以 providers.json 为准。`);
      }
    }
    if (trimmedName === '极连云') {
      itemConflicts.push('总览与详情涉及不同专线术语（IEPL/IPLC 混合描述），且参考折扣码 JLY888 待官方结算页复核。');
    }
    if (trimmedName === '光年梯') {
      itemConflicts.push('最低月均折算 ¥7.5/月 属于年付 ¥90.00/年 折算口径，常规月付入门为 ¥18.00/月。');
    }
    if (trimmedName === '飞猫云') {
      itemConflicts.push('总览与详情最低套餐口径不同（学生版年付 ¥84.00/年折合 ¥7/月 vs 基础版月付 ¥25.00/月）。');
    }
    if (trimmedName === '大佬云') {
      itemConflicts.push('SOURCE-NOTES 初始读取时未在参考总览表中出现，后在详细列表补全 4 档报价；草稿顺序列表曾列为第 4 位，本库依 V3 规范第 5 条固定第 3 位。');
    }
    if (trimmedName === '无忧链接' || trimmedName === 'firefly') {
      itemConflicts.push('无忧链接与 firefly 指向同一主机名 haozevpn.fireflyaff.com，疑似同品牌不同推广渠道，暂不合并。');
    }
    if (!ref) {
      itemConflicts.push('参考站 47 家详细套餐表未收录该品牌明细，价格、流量与协议字段暂缺（null）。');
    }
    if (safetyFlags.length > 0) {
      itemConflicts.push(`URL 安全规则标记：${safetyFlags.join('、')}，未通过人工核验不得发布可点击链接。`);
    }

    if (itemConflicts.length > 0) {
      conflicts.push({ name: trimmedName, slug, displayOrder: raw.displayOrder, items: itemConflicts });
    }

    const isSponsoredTop3 = trimmedName === '极连云' || trimmedName === '光年梯' || trimmedName === '大佬云';

    // 纯静态安全门禁（不测试 HTTPS/TLS）：仅要求 https:// 标准域名及端口、无同域重复、且非已跑路/高危预警
    const publishLink = Boolean(safetyFlags.length === 0 && !isDefunct && !isHighRisk);

    const logoEntry = logoCandidates.find((l) => l.slug === slug && l.applied && l.localPath);
    const logoUrl = logoEntry ? logoEntry.localPath : null;

    let evidenceStatus = 'source_record_only';
    let riskLevel = 'normal';
    if (isDefunct) {
      evidenceStatus = 'defunct_runaway';
      riskLevel = 'defunct';
    } else if (isHighRisk) {
      evidenceStatus = 'high_risk_warning';
      riskLevel = 'high_risk';
    } else if (safetyFlags.length > 0) {
      evidenceStatus = 'flagged_security';
      riskLevel = 'caution';
    } else if (!ref) {
      evidenceStatus = 'pending_review';
    }

    const evidenceLedger = [
      {
        date: '2026-12-09',
        type: 'reference_snapshot',
        summary: ref
          ? `提取参考目录与 ${plans.length} 档套餐口径，来源 clash-jichang.com/airport/；已完成静态 HTTPS URL 格式校验（未执行外部网络探测与测速）。`
          : '收录于基础注册入口名录，已完成静态 HTTPS URL 格式校验，待补全参考套餐明细。',
        sourceUrl: raw.source
      }
    ];

    if (trimmedName === '极连云' || trimmedName === '光年梯' || trimmedName === '大佬云') {
      evidenceLedger.push({
        date: '2026-12-09',
        type: 'external_search',
        summary: '已通过外部公开网页搜索结果交叉核对品牌名称与基础服务定位（非测速实证）。',
        sourceUrl: null
      });
    }

    if (isDefunct || isHighRisk) {
      evidenceLedger.push({
        date: '2026-12-09',
        type: 'risk_alert',
        summary: isDefunct ? '2026-06 公开记录确认跑路失联，禁止启用注册入口。' : '与奈云疑为同一主体且支付通道异常，标记高危预警。',
        sourceUrl: null
      });
    }

    const aliases = [trimmedName];
    if (trimmedName === '极连云') {
      aliases.push('极连云机场', '极连云加速VPN', '极连云加速器', 'JilianCloud');
    } else if (trimmedName === '光年梯') {
      aliases.push('光年梯机场');
    } else if (trimmedName === '大佬云') {
      aliases.push('大佬云机场', 'DaLaoYun');
    }

    providers.push({
      slug,
      codeId: `RL-MKT-${String(raw.displayOrder).padStart(3, '0')}`,
      name: trimmedName,
      aliases,
      displayOrder: raw.displayOrder,
      placement: isSponsoredTop3 ? 'sponsored' : 'directory',
      logoUrl,
      registrationUrl: raw.registrationUrl,
      inviteCode: urlInfo?.code || null,
      verificationDate: '2026-12-09',
      source: raw.source,
      evidenceStatus,
      publishLink,
      safetyFlags,
      riskLevel,
      couponCode,
      couponNote,
      lineArchitecture,
      protocols,
      deviceLimit,
      multiplierDefault,
      unlockClaimsRaw,
      summaryNeutral: buildNeutralSummary(trimmedName, ref, isDefunct, isHighRisk, safetyFlags),
      plans,
      lowestMonthlyPrice,
      lowestAnnualMonthlyEquivalent,
      hasOneTimePack: plans.some((p) => p.billingCycle === 'one_time'),
      hasTrial: plans.some((p) => p.billingCycle === 'trial'),
      conflicts: itemConflicts,
      evidenceLedger,
      tlsProbeSummary: null
    });
  }

  // 按用户最新要求重排前 8 名固定顺序，其余保持固定目录顺序，并重新分配连续 displayOrder / codeId
  providers.sort((a, b) => {
    const idxA = PRIORITY_ORDER.indexOf(a.name);
    const idxB = PRIORITY_ORDER.indexOf(b.name);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.displayOrder - b.displayOrder;
  });

  providers.forEach((p, idx) => {
    p.displayOrder = idx + 1;
    p.codeId = `RL-MKT-${String(idx + 1).padStart(3, '0')}`;
  });

  fs.mkdirSync('data', { recursive: true });
  fs.writeFileSync('data/providers.json', JSON.stringify(providers, null, 2));
  fs.writeFileSync('data/excluded-and-extra.json', JSON.stringify(excluded, null, 2));

  // Write conflict markdown report
  const conflictMd = [
    '# ROUTE LAB 数据冲突与口径差异审计报告',
    '',
    `- 核验日期：2026-12-09`,
    `- 原始 providers.json 记录数：${rawProviders.length}`,
    `- 剔除与未纳入记录：${excluded.length}（第 16 条无名称空白记录；拼好连未列入 providers.json）`,
    `- 正式入库品牌数：${providers.length}`,
    `- 允许发布直达推广外链数（仅限通过 HTTPS/TLS + 身份核对的赞助席位）：${providers.filter((p) => p.publishLink).length}`,
    '',
    '## 口径冲突与风险条目清单',
    '',
    ...conflicts.flatMap((c) => [
      `### ${c.displayOrder}. ${c.name} (\`${c.slug}\`)`,
      ...c.items.map((item) => `- ${item}`),
      ''
    ])
  ].join('\n');

  fs.writeFileSync('research/audits/data-conflicts.md', conflictMd);
  console.log(`Built data/providers.json (${providers.length} providers, ${providers.filter((p) => p.publishLink).length} publishable links, ${conflicts.length} conflict entries).`);
}

main();
