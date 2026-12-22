import { createCollection, getPaper, searchPapers, setCollectionMembership, updatePaper } from './paper-library.js';

const FALLBACK = Object.freeze({
  id: 'uncategorized',
  name: '待归类',
  description: '尚未命中主题关键词的文献；可按需手动归入其他收藏集。',
});

// Deterministic, offline keyword classifier. It is intentionally transparent:
// the same paper always receives the same category and a visible auto tag.
export const CLASSIFICATION_RULES = Object.freeze([
  {
    id: 'computing-ai', name: '计算机与人工智能',
    description: '计算机科学、人工智能、机器学习、数据与软件系统文献。',
    keywords: ['artificial intelligence', 'machine learning', 'deep learning', 'neural network', 'neural networks', 'language model', 'language models', 'large language model', 'natural language processing', 'computer vision', 'reinforcement learning', 'generative model', 'generative ai', 'transformer', 'retrieval augmented', 'representation learning', 'foundation model', 'llm', 'ai', 'computer science', 'software engineering', 'distributed system', 'database', 'algorithm', '数据挖掘', '大语言模型', '语言模型', '机器学习', '深度学习', '神经网络', '人工智能', '自然语言处理', '计算机视觉', '强化学习', '算法', '软件工程', '计算机科学', '智能体', '多模态', '检索增强'],
  },
  {
    id: 'life-medicine', name: '生命科学与医学',
    description: '生物学、医学、临床研究、遗传、神经与健康科学文献。',
    keywords: ['biology', 'biological', 'medicine', 'medical', 'clinical', 'clinical trial', 'genome', 'genomics', 'gene', 'genes', 'genetic', 'protein', 'proteins', 'cell', 'cells', 'cellular', 'disease', 'cancer', 'tumor', 'tumour', 'immune', 'immunology', 'neuroscience', 'brain', 'virus', 'viral', 'bacteria', 'microbiome', 'health', 'patient', 'patients', 'molecular', '生物', '医学', '临床', '基因', '基因组', '蛋白', '细胞', '疾病', '癌症', '肿瘤', '免疫', '神经', '脑', '病毒', '微生物', '健康', '患者', '药物'],
  },
  {
    id: 'physics-materials', name: '物理与材料',
    description: '物理学、量子、光学、凝聚态、材料与纳米科学文献。',
    keywords: ['physics', 'physical', 'quantum', 'quantum mechanics', 'optics', 'optical', 'photon', 'photonics', 'laser', 'material', 'materials', 'condensed matter', 'semiconductor', 'nanoparticle', 'nanomaterial', 'magnetic', 'magnetism', 'superconductor', 'superconductivity', 'thermodynamic', 'spectroscopy', 'energy band', '物理', '量子', '光学', '光子', '激光', '材料', '凝聚态', '半导体', '纳米', '磁学', '超导', '热力学', '光谱'],
  },
  {
    id: 'math-stats', name: '数学与统计',
    description: '数学、理论证明、统计推断、概率、优化及数值方法文献。',
    keywords: ['mathematics', 'mathematical', 'theorem', 'lemma', 'proof', 'algebra', 'geometry', 'topology', 'probability', 'statistics', 'statistical', 'bayesian', 'regression', 'causal inference', 'optimization', 'numerical method', 'differential equation', 'graph theory', 'combinatorics', 'monte carlo', '数学', '定理', '证明', '代数', '几何', '拓扑', '概率', '统计', '贝叶斯', '回归', '因果推断', '优化', '数值方法', '微分方程', '图论', '组合数学'],
  },
  {
    id: 'engineering', name: '工程与技术',
    description: '电子、机械、机器人、控制、通信、能源与制造工程文献。',
    keywords: ['engineering', 'robotics', 'robot', 'robotic', 'control system', 'control theory', 'electrical', 'electronic', 'circuit', 'signal processing', 'communication', 'wireless', 'network', 'networking', 'mechanical', 'manufacturing', 'energy', 'battery', 'photovoltaic', 'aerospace', 'civil engineering', 'sensor', 'sensing', 'automation', '工程', '机器人', '控制', '电路', '电子', '信号处理', '通信', '无线', '网络', '机械', '制造', '能源', '电池', '光伏', '航空', '传感器', '自动化'],
  },
  {
    id: 'earth-environment', name: '地球与环境科学',
    description: '气候、生态、地质、地理、海洋与可持续发展文献。',
    keywords: ['climate', 'climate change', 'earth', 'geology', 'geography', 'ocean', 'oceanography', 'atmosphere', 'atmospheric', 'ecology', 'ecological', 'biodiversity', 'environment', 'environmental', 'pollution', 'carbon', 'sustainability', 'remote sensing', 'hydrology', 'glacier', '气候', '地质', '地理', '海洋', '大气', '生态', '生物多样性', '环境', '污染', '碳', '可持续', '遥感', '水文', '冰川'],
  },
  {
    id: 'chemistry', name: '化学与化工',
    description: '化学、催化、合成、化工过程与分析化学文献。',
    keywords: ['chemistry', 'chemical', 'chemistry', 'catalysis', 'catalyst', 'catalytic', 'synthesis', 'synthetic', 'organic chemistry', 'inorganic', 'polymer', 'electrochemistry', 'electrode', 'molecule', 'molecular', 'reaction mechanism', 'spectrometry', 'chromatography', 'chemical engineering', '化学', '催化', '催化', '合成', '有机化学', '无机', '高分子', '电化学', '电极', '分子', '反应机理', '色谱', '化工'],
  },
  {
    id: 'social-economics', name: '社会科学与经济',
    description: '经济、管理、社会学、心理学、教育、政策与法学文献。',
    keywords: ['economics', 'economic', 'economy', 'finance', 'financial', 'management', 'business', 'sociology', 'sociological', 'social', 'psychology', 'psychological', 'education', 'educational', 'policy', 'political', 'politics', 'law', 'legal', 'governance', 'organization', 'market', 'behavioral', '经济', '金融', '管理', '商业', '社会', '心理', '教育', '政策', '政治', '法律', '治理', '组织', '市场', '行为'],
  },
  {
    id: 'humanities-arts', name: '人文与艺术',
    description: '历史、哲学、文学、语言学、艺术与传播研究文献。',
    keywords: ['history', 'historical', 'philosophy', 'philosophical', 'literature', 'literary', 'linguistics', 'linguistic', 'art', 'arts', 'aesthetics', 'music', 'musicology', 'media studies', 'communication studies', 'cultural studies', 'religion', '历史', '哲学', '文学', '语言学', '艺术', '美学', '音乐', '传播', '文化研究', '宗教'],
  },
]);

function normalize(value) {
  return String(value || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function includesTerm(haystack, term) {
  const needle = normalize(term);
  if (!needle) return false;
  // English keywords use token boundaries so "cell" does not match
  // "miscellaneous"; CJK keywords stay substring-based.
  if (/^[a-z0-9][a-z0-9 .-]*$/.test(needle)) {
    const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(haystack);
  }
  return haystack.includes(needle);
}

/**
 * Classify a paper using title/venue (strong) and abstract/tags (supporting).
 * Returns the highest scoring rule, or the explicit fallback category.
 */
export function classifyPaper(paper = {}) {
  const title = normalize(paper.title);
  const venue = normalize(paper.venue);
  const abstract = normalize(paper.abstract);
  const tags = normalize((paper.tags || []).join(' '));
  const scores = [];
  for (const rule of CLASSIFICATION_RULES) {
    let score = 0;
    const matched = [];
    for (const keyword of new Set(rule.keywords)) {
      let weight = 0;
      if (includesTerm(title, keyword)) weight += 4;
      if (includesTerm(venue, keyword)) weight += 2;
      if (includesTerm(tags, keyword)) weight += 2;
      if (includesTerm(abstract, keyword)) weight += 1;
      if (weight > 0) { score += weight; matched.push(keyword); }
    }
    if (score > 0) scores.push({ rule, score, matched: [...new Set(matched)].slice(0, 12) });
  }
  scores.sort((a, b) => b.score - a.score || a.rule.id.localeCompare(b.rule.id));
  if (!scores.length) {
    return { primary: { ...FALLBACK, score: 0, matched: [] }, scores: [], fallback: true };
  }
  const top = scores[0];
  return {
    primary: { id: top.rule.id, name: top.rule.name, description: top.rule.description, score: top.score, matched: top.matched },
    scores: scores.slice(0, 5).map(item => ({ id: item.rule.id, name: item.rule.name, score: item.score, matched: item.matched })),
    fallback: false,
  };
}

/**
 * Classify a stored paper, upsert a collection with the category name, attach
 * its membership and replace any previous automatic category tag.
 */
export async function autoClassifyPaper(root, paperId) {
  const paper = await getPaper(root, paperId);
  const classification = classifyPaper(paper);
  const category = classification.primary;
  const ensured = await createCollection(root, category.name, category.description);
  const collection = ensured.collection;
  await setCollectionMembership(root, paper.id, collection.id, true);
  const manualTags = (paper.tags || []).filter(tag => !String(tag).startsWith('自动分类:'));
  const tags = [...new Set([...manualTags, `自动分类:${category.name}`])];
  await updatePaper(root, paper.id, { tags });
  return {
    paperId: paper.id,
    category,
    collection: { id: collection.id, name: collection.name, created: ensured.created },
    tags,
    scores: classification.scores,
    fallback: classification.fallback,
  };
}

/**
 * Classify existing library papers in pages. By default only papers without
 * an automatic category tag are touched, so repeated runs are cheap and safe.
 */
export async function autoClassifyAllPapers(root, options = {}) {
  const onlyUnclassified = options.onlyUnclassified !== false;
  const all = [];
  let offset = 0;
  let total = 0;
  while (true) {
    const page = await searchPapers(root, { limit: 100, offset, includeArchived: true });
    total = page.total;
    all.push(...page.papers);
    offset += page.papers.length;
    if (!page.papers.length || offset >= total) break;
  }
  const targets = onlyUnclassified ? all.filter(paper => !(paper.tags || []).some(tag => String(tag).startsWith('自动分类:'))) : all;
  const results = [];
  for (const paper of targets) {
    const result = await autoClassifyPaper(root, paper.id);
    results.push({ paperId: paper.id, title: paper.title, category: result.category.name, categoryId: result.category.id, collectionId: result.collection.id, fallback: result.fallback });
  }
  return { total, targets: targets.length, classified: results.length, results };
}
