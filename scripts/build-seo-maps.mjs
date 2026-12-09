import fs from 'node:fs';
import path from 'node:path';

const questionsRaw = fs
  .readFileSync('research/inputs/questions.txt', 'utf-8')
  .split(/\r?\n/)
  .map((s) => s.trim())
  .filter(Boolean);

const TOPIC_META = {
  basics: {
    slug: 'basics',
    codeId: 'FAQ-01',
    title: '基础概念与代理体系问答',
    description: '解释机场、VPN、梯子、订阅链接与自建节点的架构差异与适用场景。'
  },
  clients: {
    slug: 'clients',
    codeId: 'FAQ-02',
    title: '客户端导入与设备限制问答',
    description: '涵盖 Clash Verge、Shadowrocket、v2rayN、Stash、Surge、sing-box 导入与设备并发规则。'
  },
  'protocols-lines': {
    slug: 'protocols-lines',
    codeId: 'FAQ-03',
    title: '节点地区、专线架构与测速统计问答',
    description: '解析 IPLC/IEPL/中转/直连区别、节点倍率计算、延迟与丢包测试方法。'
  },
  'pricing-billing': {
    slug: 'pricing-billing',
    codeId: 'FAQ-04',
    title: '计费周期、不限时包、试用与优惠码问答',
    description: '对比月付、季付、年付折算与按量不限时流量包，说明优惠码与试用局限。'
  },
  'streaming-ai': {
    slug: 'streaming-ai',
    codeId: 'FAQ-05',
    title: 'AI 工具、流媒体解锁与出口 IP 问答',
    description: '说明 ChatGPT、Claude、Netflix、TikTok 对原生 IP、住宅 IP 与导出并发的风控机制。'
  },
  troubleshooting: {
    slug: 'troubleshooting',
    codeId: 'FAQ-06',
    title: '连不上、订阅失效、跑路风险与避坑问答',
    description: '故障排查树：处理节点全红、订阅超时、订阅令牌保护与跑路应急预案。'
  },
  'selection-guides': {
    slug: 'selection-guides',
    codeId: 'FAQ-07',
    title: '榜单可信度、评估方法与站点索引规范问答',
    description: '说明第三方排行榜样本偏差、评测可信度判别及研究站点的对比结构。'
  }
};

function classifyQuestion(q) {
  if (/应该写哪些问题|应该解决哪些问题|应该写什么|应该收录哪些|替代推荐|应该怎么对比套餐|品牌页应该看哪些|推荐 2026 应该怎么更新|经常更新|榜单|排行榜|天梯榜|知乎|GitHub|Reddit|评测|可信吗|看哪些因素|还有稳定机场推荐吗|怎么选择机场|适合新手使用吗/.test(q)) {
    return 'selection-guides';
  }
  if (/跑路|打不开|联系不上|突然不能用|被封|换域名|公告|备用|失效|全红|超时|导入失败|连接失败|连不上|速度慢|卡顿|卡怎么办|白天快晚上慢|常见.*坑|容易踩哪些坑|泄露/.test(q)) {
    return 'troubleshooting';
  }
  if (/Netflix|Disney|YouTube|TikTok|ChatGPT|Gemini|Claude|AI|流媒体|原生 IP|住宅 IP|动态 IP|静态 IP|外贸|留学生|程序员|跨境电商|刷短视频|看流媒体|打游戏|游戏加速/.test(q)) {
    return 'streaming-ai';
  }
  if (/Clash|Shadowrocket|小火箭|Quantumult|Surge|Stash|v2ray|sing-box|Hiddify|客户端|安卓|iPhone|Windows|Mac|设备|共用|共享账号|分享给别人|Mihomo/.test(q)) {
    return 'clients';
  }
  if (/流量|倍率|月付|季付|年付|按量|不限时|便宜|低价|性价比|优惠码|折扣码|优惠活动|试用|套餐名字|100G|够用/.test(q)) {
    return 'pricing-billing';
  }
  if (/专线|IPLC|IEPL|中转|直连|节点|延迟|速度|丢包|测速|香港|台湾|日本|新加坡|美国|晚高峰/.test(q)) {
    return 'protocols-lines';
  }
  return 'basics';
}

function buildAnswer(q, topic) {
  // 针对典型高频问题给出精准直答，其余按主题与问题关键词生成可复核结构化直答
  if (q === '机场是什么？') {
    return '在中文代理语境中，“机场”指提供多地区、多协议代理节点订阅的服务商。与提供单一私有客户端的传统商业 VPN 不同，机场通常下发标准订阅链接（支持 Clash、Shadowrocket、sing-box 等客户端），由用户自行导入实现按域名或 IP 的规则分流。';
  }
  if (q === '机场和 VPN 有什么区别？') {
    return '商业 VPN（如常见海外一键客户端）多以全局加密隧道接管设备全部流量；机场则偏重分发多协议代理订阅（SS/Trojan/VLESS/Hysteria2），配合本地分流规则可实现“境内直连、境外代理”，在访问国内网站时不损失本地带宽。';
  }
  if (q.includes('IPLC') && q.includes('IEPL')) {
    return 'IPLC（国际专线租用电路）与 IEPL（国际以太网专线）均属于跨境点对点内网传输电路，不经普通公网国际出口拥塞路由；IEPL 基于以太网封装在弹性带宽调度上更常见。普通用户无法从面板文字直接验证底层电路真伪，须结合晚高峰丢包与延迟分位数核查。';
  }
  if (q.includes('倍率')) {
    return '节点倍率决定消耗 1GB 真实流量在套餐账户中扣除的额度：1.0x 表示按实际流量 1:1 扣除；若某节点标注 2.0x 或 3.0x，则实际 100GB 套餐在该节点下仅相当于 50GB 或 33.3GB 可用流量。可使用本站「套餐对照与倍率计算器」换算真实单 GB 成本。';
  }
  if (q.includes('原生 IP') || q.includes('住宅 IP')) {
    return '原生 IP 指 IP 地址在注册数据库（Whois/RIR）中的国家归属与实际服务器所在机房一致；住宅 IP（家宽 ISP）指 ASN 归属于当地居民宽带运营商而非云厂商机房。两者都能减少部分流媒体或 AI 平台的风控拦截，但机场标注需结合出口 ASN 工具实查且不保证永久有效。';
  }
  if (q.includes('跑路')) {
    return '“跑路”指服务商停止运维、关闭官网或节点全面失联且未退还剩余预付费用（如本站风险记录中的奈云已在 2026-06 确认失联）。降低风险的核心手段是：新手优先月付测试、不囤积超长周期预付款、将核心订阅与备用按量包分散在独立主体，并开启「备用地址/防失联页」存档。';
  }
  if (q.includes('Clash') || q.includes('Shadowrocket') || q.includes('v2rayN') || q.includes('sing-box') || q.includes('Stash') || q.includes('Quantumult') || q.includes('Surge') || q.includes('Hiddify')) {
    return `操作流程分为三步：1) 确认所用客户端内核支持的协议（例如 VLESS/Hysteria2 需 Mihomo、sing-box 或新版 Shadowrocket）；2) 在安全 HTTPS 环境下复制完整订阅链接（勿泄露含 Token 的 URL）；3) 若导入失败，检查系统时间校准、User-Agent 兼容及本地代理回环冲突。详见客户端专题页。`;
  }
  if (q.includes('ChatGPT') || q.includes('Claude') || q.includes('Gemini') || q.includes('Netflix') || q.includes('Disney') || q.includes('TikTok')) {
    return `目标服务能否正常访问取决于三个变量：1) 出口 IP 所属地区是否在服务支持名单内；2) 该出口 IP 的 ASN 类型与当前并发人数是否触发风控；3) 本地客户端 DNS 与 WebRTC 是否泄露真实地理或非预期地区信息。任何服务商的解锁状态均会随时间变化，以实时验证为准。`;
  }
  if (q.includes('香港') || q.includes('台湾') || q.includes('日本') || q.includes('新加坡') || q.includes('美国')) {
    return '节点地区选择需匹配物理距离与目标业务地区政策：港/台/日/新物理距离近、延迟通常较低，适合日常高频检索与开发文档访问；美区/欧区延迟略高，但常用于特定区域 AI 工具或本土流媒体版权库。注意香港地区并不在部分 AI 服务商的官方支持列表内。';
  }
  if (q.includes('按量计费') || q.includes('不限时')) {
    return '不限时（按量计费）套餐只限制总流量池（如 100GB–600GB）而不设定每月清零日期，适合月均消耗低于 20GB 的轻度用户或用作主用月付机场的容灾备份。仍须注意服务商存续风险及单节点倍率消耗。';
  }
  if (q.includes('月付') || q.includes('季付') || q.includes('年付')) {
    return '新购任何未知网络环境兼容性的服务时，应优先选择单月付做跨时段实测；部分特惠年付包（如折合 ¥7–¥10/月）虽然均摊单价低，但提前锁定 12 个月资金且多数不可按剩余天数退款，务必核对服务条款后再做长周期决策。';
  }
  if (q.includes('榜单') || q.includes('排行榜') || q.includes('天梯榜') || q.includes('知乎') || q.includes('GitHub') || q.includes('Reddit') || q.includes('评测')) {
    return '第三方榜单与社区帖子常存在样本偏差（仅收录有联盟返佣的服务、或未区分年付折算与单月付口径、或缺少测试时段与本地运营商基线）。可信的评估必须披露商业合作位置、保留原始冲突记录并区分「参考资料整理」与「可复现实测」。';
  }
  if (q.includes('页面应该') || q.includes('落地页应该') || q.includes('导航页应该')) {
    return '高可用且对搜索引擎/AI 友好的专题页面应包含：1) 首屏直接回答核心问题的事实摘要；2) 明确标明数据口径、统计周期与价格折算条件的对比矩阵；3) 商业披露与风险警示（如高危/已跑路隔离）；4) 相关排障路径与可核查参考来源。';
  }

  const fallbackByTopic = {
    basics: '该问题涉及代理与跨境访问基础架构：机场负责提供多协议节点订阅，客户端负责本地规则分流，二者组合实现按需转发。选型前应先明确设备系统、月均流量与预算上限。',
    clients: '不同平台客户端在内核协议支持、TUN 虚拟网卡能力与订阅格式兼容上存在差异。桌面端推荐维护活跃的 Mihomo（Clash Verge Rev）或 v2rayN/sing-box，移动端按系统选用对应官方渠道正版工具，并注意设备并发限制与令牌保护。',
    'protocols-lines': '线路质量由境内接入运营商路由、跨境传输方式（直连/BGP中转/IPLC/IEPL专线）以及晚高峰并发负载共同决定。评估时应关注 P95 延迟分位数与丢包率，而非单次静态 Ping 数值。',
    'pricing-billing': '套餐对比须统一口径：将年付折算价与单月付价格分开标注，再结合节点倍率计算有效单 GB 成本，并核对优惠码是否限定首单或排除特惠套餐。',
    'streaming-ai': '流媒体与 AI 应用访问受出口地区政策、ASN 类别（数据中心 vs 住宅宽带）及共享 IP 并发密度制约。建议结合「需求匹配矩阵」筛选标注对应支持的候选，并在首次购买时用月付验证当前可用性。',
    troubleshooting: '排查连接故障应遵循自底向上顺序：首先排除本地 Wi-Fi 丢包与系统时间偏差，其次核对订阅链接有效性（防止令牌过期或订阅域名本身被代理卡死），最后切换客户端 DNS 模式（Fake-IP/Redir-Host）或调整 TUN MTU。',
    'selection-guides': '选择服务应结合本地运营商（电信/联通/移动）、常用客户端生态与预算容错率，避免轻信夸大宣传或无依据的排名数字，以多维度客观参数与核验记录为准。'
  };
  return fallbackByTopic[topic];
}

const grouped = Object.fromEntries(Object.keys(TOPIC_META).map((k) => [k, []]));
const questionMapCsv = ['index,anchor_id,topic,route,question'];

questionsRaw.forEach((q, idx) => {
  const topic = classifyQuestion(q);
  const num = idx + 1;
  const anchorId = `q-${String(num).padStart(3, '0')}`;
  const route = `/lab/questions/${topic}/#${anchorId}`;
  grouped[topic].push({
    id: anchorId,
    index: num,
    topic,
    question: q,
    answer: buildAnswer(q, topic)
  });
  questionMapCsv.push(`${num},${anchorId},${topic},${route},"${q.replace(/"/g, '""')}"`);
});

fs.mkdirSync('data', { recursive: true });
fs.mkdirSync('research/seo', { recursive: true });

fs.writeFileSync(
  'data/questions.json',
  JSON.stringify({ topics: TOPIC_META, groups: grouped, total: questionsRaw.length }, null, 2)
);
fs.writeFileSync('research/seo/question-map.csv', questionMapCsv.join('\n'));

// Build keyword-map.csv based on keywords.txt priority groups
const keywordMappings = [
  ['机场推荐', 'P1', '/', '首页主意图：研究索引与服务对比入口'],
  ['机场推荐 2026', 'P1', '/', '首页年度研究基线（2026）'],
  ['2026 机场推荐', 'P1', '/', '首页年度研究基线（2026）'],
  ['稳定机场推荐', 'P1', '/', '首页+核验口径与晚高峰稳定性说明'],
  ['机场排行榜', 'P1', '/', '首页+综合榜（声明样本范围，合作与客观分离）'],
  ['2026 机场排行榜', 'P1', '/market/', '服务市场综合榜与多维度客观筛选'],
  ['机场天梯榜', 'P1', '/market/', '服务市场目录与核验等级展示'],
  ['2026 机场天梯榜', 'P1', '/market/', '服务市场目录与核验等级展示'],
  ['2026 最优质机场排行榜', 'P1', '/market/', '服务市场综合榜（样本偏差说明）'],
  ['2026 机场推荐排行榜', 'P1', '/market/', '服务市场综合榜'],
  ['好用机场推荐', 'P1', '/market/', '服务市场多维筛选'],
  ['靠谱机场推荐', 'P1', '/market/', '服务市场核验账本筛选'],
  ['老牌机场推荐', 'P1', '/market/', '服务市场存续记录说明'],
  ['机场推荐知乎', 'P1', '/market/reports/sample-bias-audit/', '榜单样本偏差研究报告'],
  ['机场推荐 GitHub', 'P1', '/market/reports/sample-bias-audit/', '榜单样本偏差研究报告'],
  ['机场推荐 Reddit', 'P1', '/market/reports/sample-bias-audit/', '榜单样本偏差研究报告'],
  ['极连云机场', 'P1-Brand', '/market/brand/jilianyun/', '极连云统一品牌档案页'],
  ['极连云加速VPN', 'P1-Brand', '/market/brand/jilianyun/', '极连云品牌实体统一说明页（不拆分虚假独立产品）'],
  ['极连云IP', 'P1-Brand', '/market/reports/jilianyun-ip-check/', '极连云 IP 地区声明核对方法'],
  ['极连云加速器', 'P1-Brand', '/market/brand/jilianyun/', '极连云设备与客户端支持记录'],
  ['光年梯', 'P1-Brand', '/market/brand/guangnianti/', '光年梯品牌档案页'],
  ['大佬云', 'P1-Brand', '/market/brand/dalaoyun/', '大佬云品牌档案页'],
  ['梯子推荐', 'P2', '/market/fit/vpn-ladder/', '梯子与科学上网架构选型专题'],
  ['2026 梯子推荐', 'P2', '/market/fit/vpn-ladder/', '梯子与科学上网架构选型专题'],
  ['好用的梯子推荐', 'P2', '/market/fit/vpn-ladder/', '梯子选型专题'],
  ['稳定梯子推荐', 'P2', '/market/fit/vpn-ladder/', '梯子选型专题'],
  ['便宜梯子推荐', 'P2', '/market/fit/vpn-ladder/', '梯子选型专题'],
  ['手机梯子推荐', 'P2', '/market/fit/vpn-ladder/', '移动端架构与客户端适配'],
  ['电脑梯子推荐', 'P2', '/market/fit/vpn-ladder/', '桌面端架构与客户端适配'],
  ['梯子软件推荐', 'P2', '/lab/clients/clash-verge/', '客户端软件矩阵'],
  ['梯子工具推荐', 'P2', '/market/fit/vpn-ladder/', '梯子工具架构专题'],
  ['梯子导航', 'P2', '/market/catalog/', '全库导航索引'],
  ['梯子排行榜', 'P2', '/market/fit/vpn-ladder/', '梯子选型专题'],
  ['2026 梯子排行榜', 'P2', '/market/fit/vpn-ladder/', '梯子选型专题'],
  ['翻墙梯子推荐', 'P2', '/market/fit/vpn-ladder/', '梯子选型专题'],
  ['科学上网梯子推荐', 'P2', '/market/fit/vpn-ladder/', '梯子选型专题'],
  ['魔法上网工具', 'P2', '/market/fit/vpn-ladder/', '梯子选型专题'],
  ['科学上网工具', 'P2', '/market/fit/vpn-ladder/', '梯子选型专题'],
  ['科学上网软件推荐', 'P2', '/lab/clients/clash-verge/', '客户端软件矩阵'],
  ['科学上网机场推荐', 'P2', '/market/fit/vpn-ladder/', '梯子选型专题'],
  ['Clash 机场推荐', 'P3', '/market/fit/clash/', 'Clash / Mihomo 适配选购专题'],
  ['Clash 订阅机场推荐', 'P3', '/market/fit/clash/', 'Clash 适配选购专题'],
  ['Clash 节点推荐', 'P3', '/market/fit/clash/', 'Clash 适配选购专题'],
  ['Clash 科学上网机场', 'P3', '/market/fit/clash/', 'Clash 适配选购专题'],
  ['Clash Verge 机场推荐', 'P3', '/market/fit/clash/', 'Clash Verge 适配选购专题'],
  ['Clash Meta 机场推荐', 'P3', '/market/fit/clash/', 'Mihomo 内核适配选购专题'],
  ['Shadowrocket 机场推荐', 'P3', '/market/fit/shadowrocket/', 'Shadowrocket iOS 适配选购专题'],
  ['Shadowrocket 节点推荐', 'P3', '/market/fit/shadowrocket/', 'Shadowrocket 适配选购专题'],
  ['小火箭机场推荐', 'P3', '/market/fit/shadowrocket/', 'Shadowrocket 适配选购专题'],
  ['小火箭订阅推荐', 'P3', '/market/fit/shadowrocket/', 'Shadowrocket 适配选购专题'],
  ['Quantumult X 机场推荐', 'P3', '/lab/clients/quantumult-x/', 'Quantumult X 客户端研究页'],
  ['圈 X 机场推荐', 'P3', '/lab/clients/quantumult-x/', 'Quantumult X 客户端研究页'],
  ['Surge 机场推荐', 'P3', '/lab/clients/surge/', 'Surge 客户端研究页'],
  ['Stash 机场推荐', 'P3', '/lab/clients/stash/', 'Stash 客户端研究页'],
  ['v2rayN 机场推荐', 'P3', '/market/fit/v2rayn/', 'v2rayN Windows 适配选购专题'],
  ['v2rayNG 机场推荐', 'P3', '/market/fit/v2rayn/', 'v2rayNG Android 适配选购专题'],
  ['sing-box 机场推荐', 'P3', '/market/fit/v2rayn/', 'sing-box 适配选购专题'],
  ['Hiddify 机场推荐', 'P3', '/lab/clients/hiddify/', 'Hiddify 客户端研究页'],
  ['便宜机场推荐', 'P4', '/market/fit/cheap/', '便宜与高性价比口径专题（主落地页）'],
  ['低价机场推荐', 'P4', '/market/fit/cheap/', '便宜与高性价比专题'],
  ['高性价比机场推荐', 'P4', '/market/fit/cheap/', '便宜与高性价比专题'],
  ['便宜稳定机场', 'P4', '/market/fit/cheap/', '便宜与高性价比专题'],
  ['学生党机场推荐', 'P4', '/market/fit/cheap/', '便宜与高性价比专题'],
  ['小流量机场推荐', 'P4', '/market/fit/cheap/', '便宜与高性价比专题'],
  ['按量计费机场', 'P4', '/market/fit/payg/', '按量计费与不限时流量包专题'],
  ['不限时机场推荐', 'P4', '/market/fit/payg/', '不限时流量包专题'],
  ['流量包机场推荐', 'P4', '/market/fit/payg/', '不限时流量包专题'],
  ['月付机场推荐', 'P4', '/market/plans/', '套餐周期与月付对照计算页'],
  ['年付机场推荐', 'P4', '/market/plans/', '套餐周期与年付折算对照页'],
  ['机场优惠码', 'P4', '/market/offers/', '已登记优惠码核查页'],
  ['机场折扣码', 'P4', '/market/offers/', '已登记优惠码核查页'],
  ['机场优惠活动', 'P4', '/market/offers/', '优惠有效期与条件核查页'],
  ['机场试用', 'P4', '/market/fit/trial/', '机场试用与体验专题'],
  ['免费试用机场', 'P4', '/market/fit/trial/', '机场试用与体验专题'],
  ['一元试用机场', 'P4', '/market/fit/trial/', '机场试用与体验专题'],
  ['大流量机场推荐', 'P4', '/market/plans/', '全库大流量档位矩阵'],
  ['专线机场推荐', 'P5', '/market/fit/dedicated/', '专线架构筛选专题'],
  ['IEPL 机场推荐', 'P5', '/market/fit/dedicated/', '专线架构筛选专题'],
  ['IPLC 机场推荐', 'P5', '/market/fit/dedicated/', '专线架构筛选专题'],
  ['中转机场推荐', 'P5', '/market/fit/dedicated/', '中转架构筛选专题'],
  ['直连机场推荐', 'P5', '/lab/network/transit-direct/', '直连与中转边界技术页'],
  ['BGP 机场推荐', 'P5', '/market/fit/dedicated/', 'BGP 架构筛选专题'],
  ['CN2 机场推荐', 'P5', '/lab/network/transit-direct/', '线路架构技术页'],
  ['原生 IP 机场推荐', 'P5', '/market/fit/ai-streaming/', 'AI 与流媒体原生 IP 专题'],
  ['流媒体解锁机场', 'P5', '/market/fit/ai-streaming/', 'AI 与流媒体专题'],
  ['Netflix 机场推荐', 'P5', '/market/fit/ai-streaming/', 'AI 与流媒体专题'],
  ['Disney+ 机场推荐', 'P5', '/market/fit/ai-streaming/', 'AI 与流媒体专题'],
  ['ChatGPT 机场推荐', 'P5', '/market/fit/ai-streaming/', 'AI 与流媒体专题'],
  ['TikTok 机场推荐', 'P5', '/market/fit/ai-streaming/', 'AI 与流媒体专题'],
  ['低延迟机场推荐', 'P5', '/lab/network/jitter-benchmark/', '延迟分位数与采样研究页'],
  ['晚高峰稳定机场', 'P5', '/market/fit/dedicated/', '专线与晚高峰筛选专题']
];

const kwCsv = [
  'keyword,priority,primary_url,mapping_rationale',
  ...keywordMappings.map(([kw, prio, url, note]) => `"${kw}",${prio},${url},"${note}"`)
];
fs.writeFileSync('research/seo/keyword-map.csv', kwCsv.join('\n'));

// Build internal-links.csv
const internalLinks = [
  'source_url,target_url,anchor_text,link_purpose',
  '/,/market/brand/jilianyun/,查看极连云完整参数与证据账本,首页核心赞助席位直达品牌页',
  '/,/market/brand/guangnianti/,查看光年梯完整参数与年付口径,首页核心赞助席位直达品牌页',
  '/,/market/brand/dalaoyun/,查看大佬云完整参数与合并记录,首页核心赞助席位直达品牌页',
  '/,/market/plans/,进入套餐折算与倍率计算矩阵,引导对比真实单GB成本',
  '/,/market/fit/cheap/,低价与性价比筛选专题,分流便宜词高转化意图',
  '/,/market/fit/dedicated/,IEPL/IPLC专线筛选专题,分流专线高净值意图',
  '/,/market/fit/ai-streaming/,ChatGPT与流媒体解锁约束专题,分流AI/流媒体需求',
  '/,/lab/network/iplc-iepl/,IPLC与IEPL术语核查方法,从首页线路交互图进入深层技术研究',
  '/,/lab/clients/clash-verge/,Clash Verge配置与客户端矩阵,从首页客户端选择器进入',
  '/market/,/market/catalog/,查看56家全量目录与高危避雷隔离区,市场总览衔接全量名录',
  '/market/brand/jilianyun/,/market/reports/jilianyun-public-index/,极连云公开资料索引与版本记录,品牌页互链独立品牌研究报告',
  '/market/brand/jilianyun/,/market/reports/jilianyun-vs-guangnianti/,极连云与光年梯同预算对照,品牌横向比较互链',
  '/market/fit/clash/,/lab/clients/clash-verge/,Clash Verge Rev 官方支持与内核参数,选购专题直连客户端实验页',
  '/market/fit/shadowrocket/,/lab/clients/shadowrocket/,Shadowrocket 连接日志与使用边界,选购专题直连iOS客户端页',
  '/market/fit/shadowrocket/,/world/apps/,海外 App Store 地区账号与安全边界,引导合规获取客户端',
  '/lab/diagnose/,/lab/questions/troubleshooting/,全部连接报错与订阅失效问答锚点,诊断台衔接长尾FAQ',
  '/world/ai/,/market/fit/ai-streaming/,查看支持AI工具访问的节点筛选约束,开放互联网目录回流核心转化页'
];
fs.writeFileSync('research/seo/internal-links.csv', internalLinks.join('\n'));

console.log(`Mapped ${questionsRaw.length} questions across ${Object.keys(grouped).length} topics. Generated SEO CSVs.`);
