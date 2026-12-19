import path from 'node:path';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fail } from './errors.js';
import {
  LITERATURE_SOURCES,
  formatPapersForDisplay,
  getArxivById,
  getWorkByDoi,
  normalizeArxivId,
  normalizeDoi,
  searchLiterature,
} from './literature.js';
import {
  addPaperToBibliography,
  dedupeBibliography,
  exportBibliography,
  formatStoredEntry,
  importBibliography,
  listBibliography,
  removeFromBibliography,
  searchBibliography,
} from './bibliography.js';
import { formatCitation, bibEntryToPaper } from './citations.js';
import { ingestDocuments } from './extract.js';
import { readResearchSource, formatReadSummary } from './reading.js';
import { VENUE_TYPES, searchVenues } from './venues.js';
import { verifyReferences } from './verification.js';
import { similarityReport } from './similarity.js';
import {
  addClaim,
  addExperiment,
  addLog,
  createProject,
  getProject,
  listClaims,
  listExperiments,
  listLogs,
  listProjects,
  searchLogs,
  updateExperiment,
  updateProject,
} from './workspace.js';
import { optionalInteger, requireObject, requireString, isPlainObject, oneLine } from './util.js';
import {
  addAnnotation,
  addNote,
  addPaper,
  createCollection,
  deleteAnnotation,
  deleteNote,
  getPaper,
  librarySummary,
  listCollections,
  searchPapers,
  setCollectionMembership,
  updateNote,
  updatePaper,
} from './paper-library.js';
import { downloadPaper } from './download.js';
import { compareIdeas, createIdea, getIdea, listIdeas, recordNoveltyCheck, scoreIdea, updateIdea } from './ideas.js';
import { compareReproduction, createReproduction, getReproduction, listReproductions, runReproduction, updateReproduction } from './reproduction.js';
import { compareData, correlateData, plotFigure, powerAnalysis, profileData } from './data.js';
import { compileManuscript, createManuscript, deleteSection, exportManuscript, getManuscript, listManuscripts, preflightManuscript, snapshotManuscript, updateManuscript, upsertSection } from './manuscripts.js';
import { createReview, exportReview, getReview, listReviews, removeScreening, screenReview, updateReview, upsertBias, upsertMatrix } from './review.js';
import { createDesign, getDesign, listDesigns, preregisterDesign, updateDesign } from './design.js';
import { addProvenance, exportDataset, getDataset, listDatasets, registerDataset, setDictionary, updateDataset, verifyDataset } from './dataset.js';
import { addReviewerComment, buildSubmissionPackage, createSubmission, exportSubmissionArtifact, getSubmission, listSubmissions, setChecklistItem, updateReviewerComment, updateSubmission } from './submission.js';
import { generateReport, getReport, listReports } from './report.js';
import { importLocalPdf, importScholarItems, importScholarRecords, scholarLinks, scholarStatus, searchScholarWeb } from './scholar-web.js';
import { addCard, buildGraph, exportKnowledge, getCard, listCards, markCardReviewed, removeCard, reviewCards, updateCard } from './knowledge.js';
import { landscapeResearch, traceCitations } from './citation-network.js';
import { addDecision, addFailure, addTask, exportContributions, generateHandoff, listContributions, listTasks, setContributions, updateTask } from './lab.js';
import { buildSearchQuery, getSearchQuery, listSearchQueries, removeSearchQuery, runSearchQuery, saveSearchQuery } from './search-queries.js';
import { buildReadingMatrix, exportLibrary } from './library-export.js';
import { addEvidence, deleteEvidence, evidenceSummary, exportEvidence, getEvidence, listEvidence, updateEvidence, verifyEvidence } from './evidence.js';
import { addDeviation, createProtocol, exportProtocol, getProtocol, listProtocols, updateProtocol } from './protocol.js';
import { createProposal, deleteProposalSection, exportProposal, getProposal, listProposals, preflightProposal, updateProposal, upsertProposalSection } from './proposals.js';
import { exportReproductionPackage } from './repro-package.js';
import { compareRuns } from './run-compare.js';

const ANY_OBJECT = Object.freeze({ type: 'object', properties: {}, additionalProperties: true });
const CITATION_STYLES = ['apa', 'ieee', 'gbt7714', 'mla', 'chicago', 'bibtex', 'ris', 'csljson'];

function jsonResult(value) {
  return JSON.parse(JSON.stringify(value));
}

function truncateJson(value, max = 24000) {
  const text = JSON.stringify(value, null, 2);
  return text.length > max ? `${text.slice(0, max)}\n…[truncated; ${text.length - max} more characters in the structured result]` : text;
}

function presentCall(titlePrefix, kind = 'other') {
  return (args) => {
    const focus = args?.query ?? args?.target ?? args?.title ?? args?.projectId ?? args?.action ?? args?.operation ?? '';
    return {
      card: 'generic',
      title: `${titlePrefix}${focus ? `: ${oneLine(focus, 82)}` : ''}`,
      kind,
      rawInput: typeof focus === 'string' ? focus : undefined,
    };
  };
}

function tool({ name, description, parameters, render, execution, timeoutMs = 60000, concurrency = false, title, kind = 'other' }) {
  return {
    name,
    description,
    parameters,
    output: { schema: ANY_OBJECT, render: (_args, value) => [{ type: 'text', text: render(value) }] },
    timeoutMs,
    ...(concurrency ? { isConcurrencySafe: () => true } : {}),
    presentCall: presentCall(title || name, kind),
    async execute(args, exec) {
      requireObject(args);
      return jsonResult(await execution(args, exec));
    },
  };
}

export function createResearchTools({ config = {}, resolveRoot, fetchImpl = (...args) => globalThis.fetch(...args), extractConfig = {} } = {}) {
  if (typeof resolveRoot !== 'function') fail('INVALID_INPUT', 'A workspace resolver is required.');
  const mailto = typeof config.contactEmail === 'string' && config.contactEmail.trim() ? config.contactEmail.trim() : undefined;
  const rootOf = exec => resolveRoot(exec);

  const search = tool({
    name: 'research_search',
    description: 'Search academic literature across arXiv, OpenAlex, Crossref, Semantic Scholar, PubMed, Europe PMC and DBLP (four default sources; pass sources to choose others). Returns deduplicated works with authors, year, venue, abstract, identifiers and open-access links, plus per-source failures. Failed sources are unknown, not evidence of absence.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        query: { type: 'string', description: 'Research question, title, keywords, author or DOI-related search phrase.' },
        limit: { type: 'integer', minimum: 1, maximum: 20, default: 10 },
        year_from: { type: 'integer', minimum: 1800, maximum: 2200 },
        year_to: { type: 'integer', minimum: 1800, maximum: 2200 },
        open_access_only: { type: 'boolean', default: false },
        sources: { type: 'array', items: { type: 'string', enum: [...LITERATURE_SOURCES] }, description: 'Optional subset; defaults to arxiv, openalex, crossref and semanticscholar. Extended sources: pubmed, europepmc, dblp.' },
      },
      required: ['query'],
    },
    timeoutMs: 120000, concurrency: true, kind: 'search',
    render: value => formatPapersForDisplay(value),
    execution: (args, exec) => searchLiterature({
      query: args.query, limit: args.limit, yearFrom: args.year_from, yearTo: args.year_to,
      openAccessOnly: args.open_access_only, sources: args.sources, fetchImpl, signal: exec.signal, mailto,
    }),
  });

  const queries = tool({
    name: 'research_queries',
    description: 'Structured literature search plans and reusable saved searches in .research-suite/queries/queries.json. build combines AND terms (all), OR alternatives (any), NOT exclusions (none), title/author approximate post-filters, year range, open-access and source selection; save/list/get/run/delete. Boolean/field syntax is source-dependent; results are candidates and source failures must be checked.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['build', 'save', 'list', 'get', 'run', 'delete'] },
        queryId: { type: 'string' }, name: { type: 'string' }, query: { type: 'string' },
        all: { type: 'array', items: { type: 'string' } }, any: { type: 'array', items: { type: 'string' } }, none: { type: 'array', items: { type: 'string' } },
        title: { type: 'array', items: { type: 'string' }, description: 'Approximate post-filters on returned titles.' },
        author: { type: 'array', items: { type: 'string' }, description: 'Approximate post-filters on returned author strings.' },
        language: { type: 'string', enum: ['', 'en', 'zh'], description: 'Approximate title/abstract script-ratio filter after retrieval.' },
        yearFrom: { type: 'integer', minimum: 1800, maximum: 2200 }, yearTo: { type: 'integer', minimum: 1800, maximum: 2200 }, openAccessOnly: { type: 'boolean' },
        sources: { type: 'array', items: { type: 'string', enum: [...LITERATURE_SOURCES] } }, limit: { type: 'integer', minimum: 1, maximum: 20, default: 10 },
      },
      required: ['action'],
    },
    timeoutMs: 240000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'build') return { action: 'build', ...buildSearchQuery(args) };
      if (args.action === 'save') { const { action, ...input } = args; return { action: 'save', ...(await saveSearchQuery(root, input)) }; }
      if (args.action === 'list') return { action: 'list', ...(await listSearchQueries(root, { query: args.query, limit: args.limit || 100 })) };
      if (args.action === 'get') return { action: 'get', ...(await getSearchQuery(root, args.queryId)) };
      if (args.action === 'run') return { action: 'run', ...(await runSearchQuery(root, args, { fetchImpl, signal: exec.signal, mailto })) };
      if (args.action === 'delete') return { action: 'delete', ...(await removeSearchQuery(root, requireString(args.queryId, 'queryId', { max: 200 }))) };
      fail('INVALID_INPUT', 'Unknown research_queries action.');
    },
  });

  const read = tool({
    name: 'research_read',
    description: 'Read a paper or document in bounded windows: DOI, arXiv ID, public URL, or a local PDF/DOCX/text path. Returns title/metadata when known, text, headings, abstract heuristic, total characters and next_start for continuation. Open-access full text is used when available; otherwise the abstract is returned with a clear reason.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        target: { type: 'string', description: 'DOI, arXiv ID, arXiv:/doi: identifier, public http(s) URL, or local document path.' },
        start: { type: 'integer', minimum: 0, default: 0, description: 'Character offset for a continuation window.' },
        max_chars: { type: 'integer', minimum: 200, maximum: 50000, default: 12000 },
        mode: { type: 'string', enum: ['auto', 'abstract'], default: 'auto' },
      },
      required: ['target'],
    },
    timeoutMs: 180000, concurrency: true, kind: 'read',
    render: value => formatReadSummary(value),
    execution: (args, exec) => readResearchSource({
      target: args.target, root: rootOf(exec), config: extractConfig, start: args.start, maxChars: args.max_chars || 12000,
      mode: args.mode || 'auto', fetchImpl, signal: exec.signal, mailto,
    }),
  });

  const cite = tool({
    name: 'research_cite',
    description: 'Generate a citation from metadata or an identifier (DOI / arXiv). Styles: APA, IEEE, GB/T 7714, MLA, Chicago, BibTeX, RIS, CSL JSON. Pass paper when metadata is already known, or identifier to resolve it from OpenAlex/Crossref/arXiv.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        identifier: { type: 'string', description: 'DOI or arXiv ID.' },
        paper: { type: 'object', additionalProperties: true, description: 'Normalized work metadata: title, authors, year, venue, volume, issue, pages, doi, url, arxivId.' },
        format: { type: 'string', enum: CITATION_STYLES, default: 'apa' },
        key: { type: 'string', description: 'Optional BibTeX citation key.' },
      },
      required: ['format'],
    },
    timeoutMs: 60000, concurrency: true,
    render: value => value.citation,
    execution: async (args, exec) => {
      let paper = args.paper;
      if (!paper) {
        if (typeof args.identifier !== 'string' || !args.identifier.trim()) fail('INVALID_INPUT', 'Provide either paper or identifier.');
        const doi = normalizeDoi(args.identifier);
        if (doi) paper = await getWorkByDoi(doi, { fetchImpl, signal: exec.signal, mailto });
        else {
          const arxivId = normalizeArxivId(args.identifier);
          if (!arxivId) fail('INVALID_INPUT', 'identifier must be a valid DOI or arXiv ID.');
          paper = await getArxivById(arxivId, { fetchImpl, signal: exec.signal });
        }
      }
      return { format: args.format, citation: formatCitation(paper, args.format), key: args.key };
    },
  });

  const verify = tool({
    name: 'research_verify',
    description: 'Verify references against Crossref (and OpenAlex for retraction status). Distinguishes verified, needs_review, not_found, unavailable and retracted. Unavailable/unanswered sources are reported as unknown, never as non-existent.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        references: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 20, description: 'Bibliographic strings; include DOI when available.' },
      },
      required: ['references'],
    },
    timeoutMs: 180000, concurrency: true,
    render: value => truncateJson(value),
    execution: (args, exec) => verifyReferences({ references: args.references, fetchImpl, signal: exec.signal, mailto }),
  });

  const bib = tool({
    name: 'research_bib',
    description: 'Manage the workspace BibTeX library at .research-suite/library.json: list, search, add a paper, import BibTeX/JSON, export BibTeX/JSON/CSL JSON, remove by key, or deduplicate.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['list', 'search', 'add', 'import', 'export', 'remove', 'dedupe'] },
        query: { type: 'string' },
        key: { type: 'string' },
        paper: { type: 'object', additionalProperties: true },
        content: { type: 'string' },
        format: { type: 'string', description: 'import: bibtex/json; export: bibtex/json/csljson.' },
        output_file: { type: 'string', description: 'Optional export destination relative to the workspace.' },
        limit: { type: 'integer', minimum: 1, maximum: 200, default: 20 },
        overwrite: { type: 'boolean', default: false },
      },
      required: ['action'],
    },
    timeoutMs: 60000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      switch (args.action) {
        case 'list': {
          const entries = await listBibliography(root);
          return { action: 'list', count: entries.length, entries: entries.map(entry => ({ key: entry.key, type: entry.type, title: entry.paper.title, authors: entry.paper.authors, year: entry.paper.year, venue: entry.paper.venue, doi: entry.paper.doi })) };
        }
        case 'search': {
          const entries = await searchBibliography(root, requireString(args.query, 'query'), { limit: args.limit || 20 });
          return { action: 'search', query: args.query, count: entries.length, entries: entries.map(entry => ({ key: entry.key, type: entry.type, title: bibEntryToPaper(entry).title, authors: bibEntryToPaper(entry).authors, year: bibEntryToPaper(entry).year, venue: bibEntryToPaper(entry).venue, doi: entry.fields?.doi || '' })) };
        }
        case 'add': return await addPaperToBibliography(root, args.paper, { key: args.key, overwrite: args.overwrite });
        case 'import': return { action: 'import', ...(await importBibliography(root, requireString(args.content, 'content', { max: 2000000 }), { format: args.format === 'json' || args.format === 'bibtex' ? args.format : undefined, overwrite: args.overwrite })) };
        case 'remove': return { action: 'remove', ...(await removeFromBibliography(root, requireString(args.key, 'key'))) };
        case 'dedupe': return { action: 'dedupe', ...(await dedupeBibliography(root)) };
        case 'export': {
          const format = args.format || 'bibtex';
          const exported = await exportBibliography(root, format);
          if (args.output_file) {
            const target = path.resolve(root, args.output_file);
            await mkdir(path.dirname(target), { recursive: true });
            await writeFile(target, exported.content, 'utf8');
            return { action: 'export', format, count: exported.count, output_file: args.output_file };
          }
          return { action: 'export', ...exported };
        }
        default: return fail('INVALID_INPUT', 'Unknown research_bib action.');
      }
    },
  });

  const ingest = tool({
    name: 'research_ingest',
    description: 'Batch parse local literature files (.pdf, .docx, .txt, .md, .tex, .html, .csv, .json) into normalized JSON under .research-suite/parsed. Returns per-file status, character count, page count, headings, abstract heuristic and parsed-file path; full text stays on disk for follow-up reading.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        paths: { type: 'array', items: { type: 'string' }, maxItems: 100 },
        directory: { type: 'string' },
        recursive: { type: 'boolean', default: false },
        limit: { type: 'integer', minimum: 1, maximum: 100, default: 50 },
      },
      required: [],
    },
    timeoutMs: 600000,
    render: value => `${value.parsed} parsed, ${value.failed} failed, ${value.total} total.\n${value.items.map(item => item.status === 'parsed' ? `✓ ${item.file} — ${item.chars} chars${item.pageCount ? `, ${item.pageCount} pages` : ''}${item.truncated ? ', truncated' : ''}\n  → ${item.parsedFile}\n  ${oneLine(item.abstract, 180)}` : `✗ ${item.file} — ${item.code}: ${item.error}`).join('\n')}`,
    execution: (args, exec) => ingestDocuments(rootOf(exec), { config: extractConfig, paths: args.paths, directory: args.directory, recursive: args.recursive, limit: args.limit || 50 }),
  });

  const venue = tool({
    name: 'research_venue',
    description: 'Look up journal, conference and repository metadata (publisher, ISSN, homepage, OpenAlex works/citations/h-index) for venue selection. Rankings, acceptance rates and current CFPs must still be checked on official sites.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        query: { type: 'string' },
        type: { type: 'string', enum: [...VENUE_TYPES], default: 'all' },
        limit: { type: 'integer', minimum: 1, maximum: 20, default: 10 },
      },
      required: ['query'],
    },
    timeoutMs: 60000, concurrency: true,
    render: value => `${value.count} venue(s) for “${value.query}”.\n${value.results.map(item => `- ${item.name} [${item.type}]${item.hIndex !== undefined ? ` · h-index ${item.hIndex}` : ''}${item.issnL ? ` · ISSN ${item.issnL}` : ''}${item.homepageUrl ? ` · ${item.homepageUrl}` : ''}`).join('\n')}\n${value.note}`,
    execution: (args, exec) => searchVenues({ query: args.query, type: args.type || 'all', limit: args.limit || 10, fetchImpl, signal: exec.signal, mailto }),
  });

  const project = tool({
    name: 'research_project',
    description: 'Create, list, read or update a workspace research project record (.research-suite/state.json): question, field, target venue, deadline, status and tags.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['create', 'list', 'get', 'update'] },
        projectId: { type: 'string' },
        title: { type: 'string' }, question: { type: 'string' }, description: { type: 'string' }, field: { type: 'string' },
        targetVenue: { type: 'string' }, deadline: { type: 'string' }, status: { type: 'string', enum: ['planning', 'active', 'paused', 'completed', 'archived'] },
        tags: { type: 'array', items: { type: 'string' } }, limit: { type: 'integer', minimum: 1, maximum: 500, default: 100 },
      },
      required: ['action'],
    },
    timeoutMs: 30000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'create') return { action: 'create', project: await createProject(root, args) };
      if (args.action === 'list') return { action: 'list', projects: await listProjects(root, { status: args.status, limit: args.limit || 100 }) };
      if (args.action === 'get') return { action: 'get', project: await getProject(root, requireString(args.projectId, 'projectId')) };
      if (args.action === 'update') return { action: 'update', project: await updateProject(root, requireString(args.projectId, 'projectId'), args) };
      fail('INVALID_INPUT', 'Unknown research_project action.');
    },
  });

  const idea = tool({
    name: 'research_idea',
    description: 'Research idea workspace stored in .research-suite/ideas/ideas.json. Create/list/get/update structured ideas (question, hypothesis, motivation, method, required data/resources, contributions, risks, competing hypotheses), score novelty/impact/feasibility/data-readiness/risk, and run an assistive novelty scan against external indexes plus the local library. Novelty is not a formal patent or exhaustive literature determination.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['create', 'list', 'get', 'update', 'score', 'novelty', 'compare'] },
        ideaId: { type: 'string' }, ideaIds: { type: 'array', items: { type: 'string' }, description: 'For compare: at least two idea ids.' }, title: { type: 'string' }, question: { type: 'string' }, hypothesis: { type: 'string' },
        motivation: { type: 'string' }, method: { type: 'string' }, alternativeApproach: { type: 'string' },
        requiredData: { type: 'string' }, requiredResources: { type: 'string' },
        contributions: { type: 'array', items: { type: 'string' } }, risks: { type: 'array', items: { type: 'string' } },
        competingHypotheses: { type: 'array', items: { type: 'string' } }, keywords: { type: 'array', items: { type: 'string' } },
        tags: { type: 'array', items: { type: 'string' } }, projectId: { type: 'string' },
        status: { type: 'string', enum: ['seed', 'exploring', 'validated', 'parked', 'rejected'] },
        patch: { type: 'object', additionalProperties: true, description: 'Fields to update, optionally including metrics and rationale.' },
        metrics: { type: 'object', additionalProperties: true, description: 'Scores 1..5: novelty, impact, feasibility, dataReadiness, risk (higher risk is worse).' },
        rationale: { type: 'string' }, query: { type: 'string' }, tag: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 20, default: 8 },
        sources: { type: 'array', items: { type: 'string', enum: [...LITERATURE_SOURCES] } },
        year_from: { type: 'integer', minimum: 1800, maximum: 2200 }, year_to: { type: 'integer', minimum: 1800, maximum: 2200 },
      },
      required: ['action'],
    },
    timeoutMs: 180000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'create') {
        const { action, ...input } = args;
        return { action: 'create', ...(await createIdea(root, input)) };
      }
      if (args.action === 'list') return { action: 'list', ...(await listIdeas(root, { query: args.query, status: args.status, tag: args.tag, projectId: args.projectId, limit: args.limit || 50 })) };
      if (args.action === 'get') return { action: 'get', idea: await getIdea(root, args.ideaId) };
      if (args.action === 'update') return { action: 'update', ...(await updateIdea(root, args.ideaId, args.patch || {})) };
        if (args.action === 'score') return { action: 'score', ...(await scoreIdea(root, args.ideaId, args.metrics || {}, args.rationale || '')) };
        if (args.action === 'compare') return { action: 'compare', ...(await compareIdeas(root, args.ideaIds)) };
      if (args.action === 'novelty') {
        const current = await getIdea(root, args.ideaId);
        const query = String(args.query || [current.title, ...(current.keywords || [])].join(' ')).trim();
        if (query.length < 2) fail('INVALID_INPUT', 'Provide a novelty query or an idea title/keywords.');
        const localMatches = await searchPapers(root, { query, limit: 8 });
        const external = await searchLiterature({ query, limit: args.limit || 6, yearFrom: args.year_from, yearTo: args.year_to, sources: args.sources, fetchImpl, signal: exec.signal, mailto });
        const recorded = await recordNoveltyCheck(root, args.ideaId, {
          query, external: external.results, local: localMatches.papers.map(paper => ({ id: paper.id, title: paper.title, year: paper.year })), sources: external.sources,
        });
        return { action: 'novelty', ...recorded, externalCount: external.count, failedSources: external.sources.filter(source => source.status !== 'ok') };
      }
      fail('INVALID_INPUT', 'Unknown research_idea action.');
    },
  });

  const library = tool({
    name: 'research_library',
    description: 'Self-contained local research library stored in the workspace (.research-suite/papers/library.json). Add papers from metadata, list/search by title, author, abstract, tags or cached full text, organize collections/tags/status/rating, and keep notes and colored annotations. No Zotero or external reference manager is used.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['add', 'list', 'get', 'update', 'stats', 'collections', 'collection_create', 'collection_add', 'collection_remove', 'note_add', 'note_update', 'note_delete', 'annotation_add', 'annotation_delete', 'export', 'reading_matrix'] },
        paper: { type: 'object', additionalProperties: true, description: 'For add: normalized metadata with title, authors, year, venue, abstract, doi, arxivId, url, openAccessUrl, tags, collections, status, rating.' },
        paperId: { type: 'string', description: 'Library paper id (doi:..., arxiv:..., or paper:...).' },
        query: { type: 'string', description: 'For list: searches metadata, notes, annotations and cached full text.' },
        tag: { type: 'string' }, collection: { type: 'string' }, status: { type: 'string', enum: ['unread', 'reading', 'read', 'archived'] },
        favorite: { type: 'boolean' }, includeArchived: { type: 'boolean' },
        limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 }, offset: { type: 'integer', minimum: 0, default: 0 },
        patch: { type: 'object', additionalProperties: true, description: 'For update: fields to replace (title, authors, year, venue, abstract, doi, arxivId, url, openAccessUrl, tags, collections, status, favorite, rating).' },
        name: { type: 'string' }, description: { type: 'string' },
        text: { type: 'string' }, kind: { type: 'string', enum: ['note', 'summary', 'question', 'reading', 'todo', 'idea'] }, tags: { type: 'array', items: { type: 'string' } },
        noteId: { type: 'string' },
        annotationId: { type: 'string' }, quote: { type: 'string' }, comment: { type: 'string' }, color: { type: 'string', description: 'Highlight color as #rrggbb.' },
        page: { type: 'integer', minimum: 0 }, startOffset: { type: 'integer', minimum: 0 }, endOffset: { type: 'integer', minimum: 0 },
        format: { type: 'string', enum: ['bibtex', 'csljson', 'ris', 'markdown', 'json', 'csv'], description: 'For export: bibtex/csljson/ris/markdown/json; for reading_matrix: markdown/csv/json.' }, output: { type: 'string', description: 'Optional workspace output path for export/reading_matrix.' },
      },
      required: ['action'],
    },
    timeoutMs: 60000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      switch (args.action) {
        case 'add': return { action: 'add', ...(await addPaper(root, args.paper || {})) };
        case 'list': return { action: 'list', ...(await searchPapers(root, { query: args.query, tag: args.tag, collection: args.collection, status: args.status, favorite: args.favorite, includeArchived: args.includeArchived, limit: args.limit, offset: args.offset })) };
        case 'get': return { action: 'get', paper: await getPaper(root, requireString(args.paperId, 'paperId', { max: 500 })) };
        case 'update': return { action: 'update', ...(await updatePaper(root, requireString(args.paperId, 'paperId', { max: 500 }), args.patch || {})) };
        case 'stats': return { action: 'stats', ...(await librarySummary(root)) };
        case 'collections': return { action: 'collections', collections: await listCollections(root) };
        case 'collection_create': return { action: 'collection_create', ...(await createCollection(root, args.name, args.description)) };
        case 'collection_add': return { action: 'collection_add', ...(await setCollectionMembership(root, requireString(args.paperId, 'paperId', { max: 500 }), requireString(args.collection, 'collection'), true)) };
        case 'collection_remove': return { action: 'collection_remove', ...(await setCollectionMembership(root, requireString(args.paperId, 'paperId', { max: 500 }), requireString(args.collection, 'collection'), false)) };
        case 'note_add': return { action: 'note_add', ...(await addNote(root, requireString(args.paperId, 'paperId', { max: 500 }), args.text, { kind: args.kind || 'note', tags: args.tags || [] })) };
        case 'note_update': return { action: 'note_update', ...(await updateNote(root, requireString(args.paperId, 'paperId', { max: 500 }), requireString(args.noteId, 'noteId', { max: 200 }), args.text)) };
        case 'note_delete': return { action: 'note_delete', ...(await deleteNote(root, requireString(args.paperId, 'paperId', { max: 500 }), requireString(args.noteId, 'noteId', { max: 200 }))) };
        case 'annotation_add': return { action: 'annotation_add', ...(await addAnnotation(root, requireString(args.paperId, 'paperId', { max: 500 }), { quote: args.quote, comment: args.comment || '', color: args.color || '#f4d35e', page: args.page, startOffset: args.startOffset, endOffset: args.endOffset, tags: args.tags || [] })) };
        case 'annotation_delete': return { action: 'annotation_delete', ...(await deleteAnnotation(root, requireString(args.paperId, 'paperId', { max: 500 }), requireString(args.annotationId, 'annotationId', { max: 200 }))) };
        case 'export': return { action: 'export', ...(await exportLibrary(root, args)) };
        case 'reading_matrix': return { action: 'reading_matrix', ...(await buildReadingMatrix(root, args)) };
        default: fail('INVALID_INPUT', 'Unknown research_library action.');
      }
    },
  });

  const repro = tool({
    name: 'research_repro',
    description: 'Paper reproduction workspace in .research-suite/reproductions/. Create a scaffold with metadata card (paper/code/data links, environment, seeds, reported metrics), record actual command runs with captured stdout/stderr/logs/exit code/timing/metrics, and compare observed metrics with reported values into a Markdown + JSON report. Verdict covers only supplied metrics/tolerance and is not a full reproduction certificate.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['create', 'list', 'get', 'update', 'run', 'compare', 'package'] },
        reproId: { type: 'string' }, title: { type: 'string' },
        paperId: { type: 'string' }, paperTitle: { type: 'string' }, paperUrl: { type: 'string' }, codeUrl: { type: 'string' }, dataUrl: { type: 'string' },
        projectId: { type: 'string' }, status: { type: 'string', enum: ['planning', 'in_progress', 'completed', 'failed', 'abandoned'] },
        notes: { type: 'string' }, reportedMetrics: { type: 'object', additionalProperties: true },
        environment: { type: 'object', additionalProperties: true }, seeds: { type: 'array', items: {} },
        metricsDefinitions: { type: 'array', items: { type: 'object', additionalProperties: true } },
        patch: { type: 'object', additionalProperties: true }, query: { type: 'string' }, limit: { type: 'integer', minimum: 1, maximum: 200, default: 100 },
        command: { type: 'string', description: 'Executable path or command string. With args omitted the string is run through the platform shell.' },
        args: { type: 'array', items: { type: 'string' }, description: 'Optional argv array; when supplied command is spawned directly without a shell.' },
        env: { type: 'object', additionalProperties: { type: 'string' } }, timeoutMs: { type: 'integer', minimum: 100, maximum: 1800000, default: 300000 },
        label: { type: 'string' }, metrics: { type: 'object', additionalProperties: true },
        runId: { type: 'string' }, tolerancePct: { type: 'integer', minimum: 0, maximum: 10000, default: 1 },
        reported: { type: 'object', additionalProperties: true }, observed: { type: 'object', additionalProperties: true },
        maxFileBytes: { type: 'integer', minimum: 1024, maximum: 52428800, default: 5242880 }, maxTotalBytes: { type: 'integer', minimum: 1024, maximum: 209715200, default: 52428800 },
      },
      required: ['action'],
    },
    timeoutMs: 1800000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'create') {
        const { action, ...input } = args;
        return { action: 'create', ...(await createReproduction(root, input)) };
      }
      if (args.action === 'list') return { action: 'list', ...(await listReproductions(root, { query: args.query, status: args.status, projectId: args.projectId, limit: args.limit || 100 })) };
      if (args.action === 'get') return { action: 'get', reproduction: await getReproduction(root, args.reproId) };
      if (args.action === 'update') return { action: 'update', ...(await updateReproduction(root, args.reproId, args.patch || {})) };
      if (args.action === 'run') return { action: 'run', ...(await runReproduction(root, args.reproId, args)) };
      if (args.action === 'compare') return { action: 'compare', ...(await compareReproduction(root, args.reproId, args)) };
      if (args.action === 'package') return { action: 'package', ...(await exportReproductionPackage(root, args.reproId, args, { config, signal: exec.signal })) };
      fail('INVALID_INPUT', 'Unknown research_repro action.');
    },
  });

  const data = tool({
    name: 'research_data',
    description: 'Local data analysis with pandas/SciPy/statsmodels: profile a CSV/TSV/JSON/XLSX dataset (rows, columns, missingness, numeric summaries, preview), compare numeric groups (auto/Welch/Student t-test, Mann-Whitney, one-way ANOVA or Kruskal-Wallis with assumption checks, effect size and Holm-adjusted posthoc), compute Pearson/Spearman/Kendall correlation, or estimate sample size/power (two-sample t, one-way ANOVA, two proportions, correlation). Returns explicit p-values, effect sizes and caveats; never proves causation.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['profile', 'compare', 'correlate', 'power', 'run_compare'] },
        path: { type: 'string', description: 'CSV/TSV/JSON/XLSX path inside the workspace.' },
        previewRows: { type: 'integer', minimum: 1, maximum: 20, default: 5 },
        groups: { type: 'object', additionalProperties: { type: 'array', items: { type: 'number' } }, description: 'Inline map of group label -> numeric values for compare.' },
        valueColumn: { type: 'string' }, groupColumn: { type: 'string' },
        test: { type: 'string', enum: ['auto', 'welch', 'student', 'mannwhitney', 'anova', 'kruskal'], description: 'Group comparison test. auto chooses based on Shapiro/Levene diagnostics.' },
        x: { type: 'array', items: { type: 'number' } }, y: { type: 'array', items: { type: 'number' } },
        xColumn: { type: 'string' }, yColumn: { type: 'string' },
        method: { type: 'string', enum: ['auto', 'pearson', 'spearman', 'kendall'] },
        design: { type: 'string', enum: ['two_sample_t', 'one_way_anova', 'two_proportions', 'correlation'], description: 'Power analysis design for action=power.' },
        effectSize: { type: 'number', description: 'Power effect size: Cohen d for two_sample_t, Cohen f for one_way_anova, |r| for correlation.' },
        p1: { type: 'number', minimum: 0, maximum: 1 }, p2: { type: 'number', minimum: 0, maximum: 1 },
        alpha: { type: 'number', minimum: 0.000001, maximum: 0.5, default: 0.05 },
        desiredPower: { type: 'number', minimum: 0.000001, maximum: 0.999999, default: 0.8 },
        nPerGroup: { type: 'integer', minimum: 2, description: 'Optional achieved-power check at this per-group sample size.' },
        kGroups: { type: 'integer', minimum: 2, maximum: 100, description: 'Number of groups for one_way_anova.' },
        runs: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'For run_compare: [{name, metrics:{...}, config?}] at least two runs.' }, baseline: { type: 'string', description: 'For run_compare: baseline run name (default first run).' }, lowerIsBetter: { type: 'array', items: { type: 'string' }, description: 'For run_compare: metric names where lower is better.' },
      },
      required: ['action'],
    },
    timeoutMs: 180000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      const context = { config, signal: exec.signal };
      if (args.action === 'profile') return { action: 'profile', ...(await profileData(root, args, context)) };
      if (args.action === 'compare') return { action: 'compare', ...(await compareData(root, args, context)) };
      if (args.action === 'correlate') return { action: 'correlate', ...(await correlateData(root, args, context)) };
      if (args.action === 'power') return { action: 'power', ...(await powerAnalysis(root, args, context)) };
      if (args.action === 'run_compare') return { action: 'run_compare', ...compareRuns(args) };
      fail('INVALID_INPUT', 'Unknown research_data action.');
    },
  });

  const plot = tool({
    name: 'research_plot',
    description: 'Publication-style local scientific figures with matplotlib/seaborn: bar, line, scatter, box, hist, heatmap, roc, pr or confusion. Provide inline data (bar/line: {x, series:[{name, values, errors?}]}; scatter: {x,y,groups?}; box: {groups}; hist: {values,bins?}; heatmap: {matrix,xLabels?,yLabels?}; roc/pr: {y_true,scores}; confusion: {y_true,y_pred,labels?}). Saves PNG/SVG and a reproducible spec + manifest under .research-suite/figures/. Uses local Python only.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        type: { type: 'string', enum: ['bar', 'line', 'scatter', 'box', 'hist', 'heatmap', 'roc', 'pr', 'confusion'] },
        data: { type: 'object', additionalProperties: true },
        title: { type: 'string' }, xLabel: { type: 'string' }, yLabel: { type: 'string' },
        width: { type: 'number', minimum: 3, maximum: 20, default: 9 }, height: { type: 'number', minimum: 2.5, maximum: 16, default: 5.5 },
        dpi: { type: 'integer', minimum: 72, maximum: 600, default: 180 },
        theme: { type: 'string', enum: ['colorblind', 'ocean', 'warm', 'forest'], default: 'colorblind' },
        cmap: { type: 'string', description: 'Matplotlib colormap for heatmaps.' },
        trendline: { type: 'boolean', description: 'Scatter only: add a linear fit line.' },
        formats: { type: 'array', items: { type: 'string', enum: ['png', 'svg'] }, description: 'Defaults to png (or svg if output ends with .svg).' },
        output: { type: 'string', description: 'Optional output base filename/path inside the workspace (extension optional).' },
      },
      required: ['type', 'data'],
    },
    timeoutMs: 180000,
    render: value => truncateJson(value),
    execution: async (args, exec) => ({ action: 'plot', ...(await plotFigure(rootOf(exec), args, { config, signal: exec.signal })) }),
  });

  const manuscript = tool({
    name: 'research_manuscript',
    description: 'Structured manuscript workspace in .research-suite/manuscripts/: create/list/get/update metadata; upsert or delete sections; insert citations as {{cite:bibkey1,bibkey2}} (or [@bibkey]) resolved only from the local bibliography; snapshot immutable versions; export resolved Markdown, LaTeX and styled DOCX. Unknown citation keys fail loudly and references are never invented.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['create', 'list', 'get', 'update', 'upsert_section', 'delete_section', 'snapshot', 'preflight', 'export'] },
        manuscriptId: { type: 'string' }, sectionId: { type: 'string' },
        title: { type: 'string' }, subtitle: { type: 'string' }, authors: { type: 'array', items: { type: 'string' } },
        abstract: { type: 'string' }, keywords: { type: 'array', items: { type: 'string' } }, venue: { type: 'string' }, language: { type: 'string' },
        status: { type: 'string', enum: ['draft', 'revising', 'in_review', 'submitted', 'accepted', 'published', 'archived'] },
        citationStyle: { type: 'string', enum: ['apa', 'ieee', 'gbt7714', 'mla', 'chicago'] },
        references: { type: 'array', items: { type: 'string' }, description: 'Extra bibliography keys to include even when not cited in sections.' },
        sections: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Initial ordered sections for create: [{title, content}].' },
        content: { type: 'string', description: 'Section body. Supports Markdown paragraphs/lists and citation placeholders.' },
        position: { type: 'integer', minimum: 1, description: '1-based insertion position for a new section.' },
        patch: { type: 'object', additionalProperties: true }, query: { type: 'string' }, limit: { type: 'integer', minimum: 1, maximum: 200, default: 100 },
        label: { type: 'string' }, note: { type: 'string' },
        format: { type: 'string', enum: ['markdown', 'latex', 'docx', 'pdf'], description: 'Single export format (or use formats).' },
        formats: { type: 'array', items: { type: 'string', enum: ['markdown', 'latex', 'docx', 'pdf'] }, description: 'Export formats to write; pdf uses local reportlab.' },
        style: { type: 'string', enum: ['apa', 'ieee', 'gbt7714', 'mla', 'chicago'], description: 'Optional citation-style override for export.' },
        output: { type: 'string', description: 'Optional export base path inside the workspace, without extension.' },
      },
      required: ['action'],
    },
    timeoutMs: 180000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'create') {
        const { action, ...input } = args;
        return { action: 'create', ...(await createManuscript(root, input)) };
      }
      if (args.action === 'list') return { action: 'list', ...(await listManuscripts(root, { query: args.query, status: args.status, limit: args.limit || 100 })) };
      if (args.action === 'get') return { action: 'get', manuscript: await getManuscript(root, args.manuscriptId) };
      if (args.action === 'update') return { action: 'update', ...(await updateManuscript(root, args.manuscriptId, args.patch || {})) };
      if (args.action === 'upsert_section') return { action: 'upsert_section', ...(await upsertSection(root, args.manuscriptId, args)) };
      if (args.action === 'delete_section') return { action: 'delete_section', ...(await deleteSection(root, args.manuscriptId, args.sectionId)) };
        if (args.action === 'snapshot') return { action: 'snapshot', ...(await snapshotManuscript(root, args.manuscriptId, { label: args.label, note: args.note })) };
        if (args.action === 'preflight') return { action: 'preflight', ...(await preflightManuscript(root, args.manuscriptId, { style: args.style })) };
      if (args.action === 'export') return { action: 'export', ...(await exportManuscript(root, args.manuscriptId, args, { config, signal: exec.signal })) };
      fail('INVALID_INPUT', 'Unknown research_manuscript action.');
    },
  });

  const review = tool({
    name: 'research_review',
    description: 'Systematic-review workspace in .research-suite/reviews/: eligibility criteria and protocol, source record counts, title-abstract/full-text screening decisions, PRISMA-lite flow derived from local records, evidence matrix (research question/method/data/findings/limitations/reproducibility/notes plus custom columns), risk-of-bias domain assessments, and Markdown/CSV/JSON exports. All entries are human/agent-entered local records; automated suggestions need source checking.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['create', 'list', 'get', 'update', 'screen', 'remove_screening', 'matrix_upsert', 'bias_upsert', 'export'] },
        reviewId: { type: 'string' }, recordId: { type: 'string' }, rowId: { type: 'string' }, biasId: { type: 'string' },
        title: { type: 'string' }, question: { type: 'string' }, protocol: { type: 'string' },
        criteria: { type: 'object', additionalProperties: true, description: '{include:[...], exclude:[...]} eligibility criteria.' },
        sources: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Source record counts: [{name, records, note}].' },
        patch: { type: 'object', additionalProperties: true }, query: { type: 'string' }, limit: { type: 'integer', minimum: 1, maximum: 200, default: 100 },
        paperId: { type: 'string' }, authors: { type: 'array', items: { type: 'string' } }, year: { type: 'integer', minimum: 0, maximum: 9999 },
        venue: { type: 'string' }, doi: { type: 'string' }, source: { type: 'string' }, stage: { type: 'string', enum: ['title_abstract', 'full_text'] },
        decision: { type: 'string', enum: ['pending', 'include', 'exclude', 'maybe'] }, reason: { type: 'string' }, notes: { type: 'string' },
        tags: { type: 'array', items: { type: 'string' } }, duplicate: { type: 'boolean' },
        columns: { type: 'object', additionalProperties: true, description: 'Evidence matrix values keyed by column name (e.g. researchQuestion, method, data, findings, limitations, reproducibility).' },
        tool: { type: 'string', description: 'Risk-of-bias tool name, e.g. RoB 2, ROBIS, Newcastle-Ottawa, GRADE, custom.' },
        domains: { type: 'object', additionalProperties: true, description: 'Risk-of-bias domains keyed by domain name: {judgement: low|some_concerns|high|unclear, rationale} or judgement string.' },
        overall: { type: 'string' }, format: { type: 'string', enum: ['markdown', 'csv', 'json'] },
        formats: { type: 'array', items: { type: 'string', enum: ['markdown', 'csv', 'json'] } }, output: { type: 'string' },
      },
      required: ['action'],
    },
    timeoutMs: 120000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'create') {
        const { action, ...input } = args;
        return { action: 'create', ...(await createReview(root, input)) };
      }
      if (args.action === 'list') return { action: 'list', ...(await listReviews(root, { query: args.query, status: args.status, limit: args.limit || 100 })) };
      if (args.action === 'get') return { action: 'get', review: await getReview(root, args.reviewId) };
      if (args.action === 'update') return { action: 'update', ...(await updateReview(root, args.reviewId, args.patch || {})) };
      if (args.action === 'screen') return { action: 'screen', ...(await screenReview(root, args.reviewId, args)) };
      if (args.action === 'remove_screening') return { action: 'remove_screening', ...(await removeScreening(root, args.reviewId, args.recordId)) };
      if (args.action === 'matrix_upsert') return { action: 'matrix_upsert', ...(await upsertMatrix(root, args.reviewId, args)) };
      if (args.action === 'bias_upsert') return { action: 'bias_upsert', ...(await upsertBias(root, args.reviewId, args)) };
      if (args.action === 'export') return { action: 'export', ...(await exportReview(root, args.reviewId, args)) };
      fail('INVALID_INPUT', 'Unknown research_review action.');
    },
  });

  const design = tool({
    name: 'research_design',
    description: 'Study-protocol / pre-registration workspace in .research-suite/designs/: research question, design, falsifiable hypothesis, outcomes, analysis plan, sample-size/power plan, randomization/blinding/stopping, eligibility, ethics approval/consent/data-protection/risks; completeness checklist; immutable local pre-registration snapshot (JSON + Markdown). This is a local snapshot, not a submission to an external registry.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['create', 'list', 'get', 'update', 'preregister'] },
        designId: { type: 'string' }, title: { type: 'string' }, question: { type: 'string' }, designType: { type: 'string' }, hypothesis: { type: 'string' },
        primaryOutcome: { type: 'string' }, secondaryOutcomes: { type: 'array', items: { type: 'string' } }, analysisPlan: { type: 'string' },
        sampleSizePlan: { type: 'string' }, randomization: { type: 'string' }, blinding: { type: 'string' }, stoppingRules: { type: 'string' },
        inclusionCriteria: { type: 'array', items: { type: 'string' } }, exclusionCriteria: { type: 'array', items: { type: 'string' } },
        powerAnalysis: { type: 'object', additionalProperties: true }, ethics: { type: 'object', additionalProperties: true },
        status: { type: 'string', enum: ['draft', 'active', 'completed', 'archived'] }, patch: { type: 'object', additionalProperties: true },
        query: { type: 'string' }, limit: { type: 'integer', minimum: 1, maximum: 200, default: 100 },
        platform: { type: 'string', description: 'Preregistration platform name (local snapshot only, not submitted).' }, identifier: { type: 'string' }, url: { type: 'string' },
      },
      required: ['action'],
    },
    timeoutMs: 60000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'create') { const { action, ...input } = args; return { action: 'create', ...(await createDesign(root, input)) }; }
      if (args.action === 'list') return { action: 'list', ...(await listDesigns(root, { query: args.query, status: args.status, limit: args.limit || 100 })) };
      if (args.action === 'get') return { action: 'get', design: await getDesign(root, args.designId) };
      if (args.action === 'update') return { action: 'update', ...(await updateDesign(root, args.designId, args.patch || {})) };
      if (args.action === 'preregister') return { action: 'preregister', ...(await preregisterDesign(root, args.designId, args)) };
      fail('INVALID_INPUT', 'Unknown research_design action.');
    },
  });

  const dataset = tool({
    name: 'research_dataset',
    description: 'Local dataset registry and provenance in .research-suite/datasets/: register a workspace data file with SHA-256/size, source/accession/license/owner, data dictionary columns (name/type/unit/role/description/missing policy), immutable-ish provenance events, content hash verification, Markdown/JSON data dictionary export. Optional profile=true derives column types via research_data.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['register', 'list', 'get', 'update', 'dictionary_set', 'provenance_add', 'verify', 'export'] },
        datasetId: { type: 'string' }, title: { type: 'string' }, description: { type: 'string' }, path: { type: 'string' }, format: { type: 'string' },
        source: { type: 'string' }, sourceUrl: { type: 'string' }, license: { type: 'string' }, accession: { type: 'string' }, version: { type: 'string' }, owner: { type: 'string' }, accessDate: { type: 'string' }, notes: { type: 'string' },
        columns: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Data dictionary columns: {name,type,description,unit,role,missingPolicy,notes}.' },
        profile: { type: 'boolean', description: 'On register, profile the local file and prefill column types.' },
        patch: { type: 'object', additionalProperties: true }, query: { type: 'string' }, limit: { type: 'integer', minimum: 1, maximum: 200, default: 100 },
        stage: { type: 'string', enum: ['collected', 'cleaned', 'transformed', 'validated', 'analyzed', 'exported', 'other'] },
        by: { type: 'string' }, at: { type: 'string' }, command: { type: 'string' }, artifacts: { type: 'array', items: { type: 'string' } },
        formats: { type: 'array', items: { type: 'string', enum: ['markdown', 'json'] } }, output: { type: 'string' },
      },
      required: ['action'],
    },
    timeoutMs: 180000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'register') { const { action, ...input } = args; return { action: 'register', ...(await registerDataset(root, input, { config, signal: exec.signal })) }; }
      if (args.action === 'list') return { action: 'list', ...(await listDatasets(root, { query: args.query, limit: args.limit || 100 })) };
      if (args.action === 'get') return { action: 'get', dataset: await getDataset(root, args.datasetId) };
      if (args.action === 'update') return { action: 'update', ...(await updateDataset(root, args.datasetId, args.patch || {})) };
      if (args.action === 'dictionary_set') return { action: 'dictionary_set', ...(await setDictionary(root, args.datasetId, args.columns || [])) };
      if (args.action === 'provenance_add') return { action: 'provenance_add', ...(await addProvenance(root, args.datasetId, args)) };
      if (args.action === 'verify') return { action: 'verify', ...(await verifyDataset(root, args.datasetId)) };
      if (args.action === 'export') return { action: 'export', ...(await exportDataset(root, args.datasetId, args)) };
      fail('INVALID_INPUT', 'Unknown research_dataset action.');
    },
  });

  const submission = tool({
    name: 'research_submission',
    description: 'Submission workspace in .research-suite/submissions/: reporting-guideline checklists (CONSORT/STROBE/PRISMA/ARRIVE/TRIPOD/GENERIC templates—not a substitute for the official checklist), submission status/venue/deadline, reviewer comments with responses/changes/locations/status, Markdown exports, and a local zip submission package combining the latest manuscript exports, extra workspace files, summary, checklist and response letter.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['create', 'list', 'get', 'update', 'checklist_set', 'reviewer_add', 'reviewer_update', 'export', 'package'] },
        submissionId: { type: 'string' }, title: { type: 'string' }, manuscriptId: { type: 'string' }, venue: { type: 'string' }, articleType: { type: 'string' },
        guideline: { type: 'string', enum: ['CONSORT', 'STROBE', 'PRISMA', 'ARRIVE', 'TRIPOD', 'GENERIC'] },
        status: { type: 'string', enum: ['preparing', 'ready', 'submitted', 'accepted', 'rejected', 'revise', 'withdrawn'] },
        deadline: { type: 'string' }, notes: { type: 'string' },
        checklist: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Optional initial checklist items: [{label,status?,evidence?,owner?,notes?}].' },
        patch: { type: 'object', additionalProperties: true }, query: { type: 'string' }, limit: { type: 'integer', minimum: 1, maximum: 200, default: 100 },
        itemId: { type: 'string' }, label: { type: 'string' }, itemStatus: { type: 'string', enum: ['todo', 'in_progress', 'done', 'not_applicable'] },
        evidence: { type: 'string' }, owner: { type: 'string' },
        commentId: { type: 'string' }, reviewer: { type: 'string' }, round: { type: 'integer', minimum: 1, maximum: 20, default: 1 },
        comment: { type: 'string' }, response: { type: 'string' }, changes: { type: 'string' }, location: { type: 'string' },
        reviewStatus: { type: 'string', enum: ['open', 'responded', 'resolved'] },
        kind: { type: 'string', enum: ['checklist', 'response', 'summary'] }, output: { type: 'string' },
        files: { type: 'array', items: { type: 'string' }, description: 'Optional extra workspace files for the submission package.' },
        includeManuscript: { type: 'boolean', default: true },
      },
      required: ['action'],
    },
    timeoutMs: 180000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'create') { const { action, ...input } = args; return { action: 'create', ...(await createSubmission(root, input)) }; }
      if (args.action === 'list') return { action: 'list', ...(await listSubmissions(root, { query: args.query, status: args.status, limit: args.limit || 100 })) };
      if (args.action === 'get') return { action: 'get', submission: await getSubmission(root, args.submissionId) };
      if (args.action === 'update') return { action: 'update', ...(await updateSubmission(root, args.submissionId, args.patch || {})) };
      if (args.action === 'checklist_set') { const input = { ...args }; if (args.itemStatus !== undefined) input.status = args.itemStatus; const { action, ...rest } = input; return { action: 'checklist_set', ...(await setChecklistItem(root, args.submissionId, rest)) }; }
      if (args.action === 'reviewer_add') { const input = { ...args }; if (args.reviewStatus !== undefined) input.status = args.reviewStatus; const { action, ...rest } = input; return { action: 'reviewer_add', ...(await addReviewerComment(root, args.submissionId, rest)) }; }
      if (args.action === 'reviewer_update') { const patch = {}; for (const field of ['reviewer', 'comment', 'response', 'changes', 'location', 'round']) if (args[field] !== undefined) patch[field] = args[field]; if (args.reviewStatus !== undefined) patch.status = args.reviewStatus; return { action: 'reviewer_update', ...(await updateReviewerComment(root, args.submissionId, args.commentId, patch)) }; }
      if (args.action === 'export') return { action: 'export', ...(await exportSubmissionArtifact(root, args.submissionId, args)) };
      if (args.action === 'package') return { action: 'package', ...(await buildSubmissionPackage(root, args.submissionId, { ...args, signal: exec.signal })) };
      fail('INVALID_INPUT', 'Unknown research_submission action.');
    },
  });

  const report = tool({
    name: 'research_report',
    description: 'Generate local research communication artifacts from workspace records: action generate with kind weekly, group_meeting, poster, slides or defense outline; optional highlights/nextSteps and period (days/since, projectId). Reads projects, logs, claims, experiments, reproductions, reviews, designs, datasets and manuscripts within the period and writes a Markdown report under .research-suite/reports/. Drafts must be verified before sharing.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['generate', 'list', 'get'] },
        kind: { type: 'string', enum: ['weekly', 'group_meeting', 'poster', 'slides', 'defense'] },
        title: { type: 'string' }, projectId: { type: 'string' }, highlights: { type: 'array', items: { type: 'string' } }, nextSteps: { type: 'array', items: { type: 'string' } }, notes: { type: 'string' },
        days: { type: 'integer', minimum: 1, maximum: 365, default: 7 }, since: { type: 'string' }, query: { type: 'string' }, reportId: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 200, default: 100 },
      },
      required: ['action'],
    },
    timeoutMs: 60000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'generate') { const { action, ...input } = args; return { action: 'generate', ...(await generateReport(root, input)) }; }
      if (args.action === 'list') return { action: 'list', ...(await listReports(root, { query: args.query, kind: args.kind, limit: args.limit || 100 })) };
      if (args.action === 'get') return { action: 'get', report: await getReport(root, args.reportId) };
      fail('INVALID_INPUT', 'Unknown research_report action.');
    },
  });

  const knowledge = tool({
    name: 'research_knowledge',
    description: 'Local knowledge base and concept graph in .research-suite/knowledge/: structured cards (concept/method/dataset/metric/question/finding/term/note) with summary/body/question-answer/source quote/page/tags/local paperIds/links; filter/search; question-card review queue and mark-reviewed; graph across cards, papers, tags and free concept links; Markdown/JSON/Mermaid export. Local knowledge records are aids, not evidence by themselves.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['card_add', 'card_get', 'card_update', 'card_delete', 'card_list', 'review', 'mark_reviewed', 'graph', 'export'] },
        cardId: { type: 'string' }, title: { type: 'string' }, type: { type: 'string', enum: ['concept', 'method', 'dataset', 'metric', 'question', 'finding', 'term', 'note'] },
        summary: { type: 'string' }, body: { type: 'string' }, question: { type: 'string' }, answer: { type: 'string' }, sourceQuote: { type: 'string' }, page: { type: 'integer', minimum: 0 },
        tags: { type: 'array', items: { type: 'string' } }, paperIds: { type: 'array', items: { type: 'string' } }, links: { type: 'array', items: { type: 'string' } },
        patch: { type: 'object', additionalProperties: true }, query: { type: 'string' }, tag: { type: 'string' }, limit: { type: 'integer', minimum: 1, maximum: 500, default: 100 },
        format: { type: 'string', enum: ['markdown', 'json', 'mermaid'] }, formats: { type: 'array', items: { type: 'string', enum: ['markdown', 'json', 'mermaid'] } }, output: { type: 'string' },
      },
      required: ['action'],
    },
    timeoutMs: 60000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'card_add') { const { action, ...input } = args; return { action: 'card_add', ...(await addCard(root, input)) }; }
      if (args.action === 'card_get') return { action: 'card_get', card: await getCard(root, args.cardId) };
      if (args.action === 'card_update') return { action: 'card_update', ...(await updateCard(root, args.cardId, args.patch || {})) };
      if (args.action === 'card_delete') return { action: 'card_delete', ...(await removeCard(root, args.cardId)) };
      if (args.action === 'card_list') return { action: 'card_list', ...(await listCards(root, { query: args.query, type: args.type, tag: args.tag, paperId: args.paperId, limit: args.limit || 100 })) };
      if (args.action === 'review') return { action: 'review', ...(await reviewCards(root, { tag: args.tag, limit: args.limit || 20 })) };
      if (args.action === 'mark_reviewed') return { action: 'mark_reviewed', ...(await markCardReviewed(root, args.cardId)) };
      if (args.action === 'graph') return { action: 'graph', ...(await buildGraph(root)) };
      if (args.action === 'export') return { action: 'export', ...(await exportKnowledge(root, args)) };
      fail('INVALID_INPUT', 'Unknown research_knowledge action.');
    },
  });

  const citations = tool({
    name: 'research_citations',
    description: 'Citation network and research landscape: action trace with local paperId (with DOI/title), doi or title fetches OpenAlex referenced works and citing works (bounded) and saves a trace JSON + Mermaid graph; action landscape searches multiple literature sources for a topic and returns by-year counts, top venues, keyword frequencies, most-cited sample papers, source failures and caveats. Indexed citation coverage is partial; verify against sources.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['trace', 'landscape'] },
        paperId: { type: 'string' }, doi: { type: 'string' }, title: { type: 'string' }, query: { type: 'string' }, limit: { type: 'integer', minimum: 1, maximum: 25, default: 10 },
        sources: { type: 'array', items: { type: 'string', enum: [...LITERATURE_SOURCES] } }, yearFrom: { type: 'integer', minimum: 1800, maximum: 2200 }, yearTo: { type: 'integer', minimum: 1800, maximum: 2200 },
      },
      required: ['action'],
    },
    timeoutMs: 300000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'trace') return { action: 'trace', ...(await traceCitations(root, args, { fetchImpl, signal: exec.signal, mailto })) };
      if (args.action === 'landscape') return { action: 'landscape', ...(await landscapeResearch(root, args, { config, fetchImpl, signal: exec.signal })) };
      fail('INVALID_INPUT', 'Unknown research_citations action.');
    },
  });

  const evidence = tool({
    name: 'research_evidence',
    description: 'Structured claim-evidence ledger in .research-suite/evidence/: every record requires a source quote plus source or local paperId, optional page/locator/tags/claim/project links, relation supports/contradicts/neutral/unclear, strength low/moderate/high, explicit aiDistilled flag and limitations. verify checks quotes against the local paper text index (not truth or study quality); Markdown/JSON/CSV audit export. Never fabricates quotes and never treats absence from a text index as proof of absence from the paper.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['add', 'list', 'get', 'update', 'verify', 'delete', 'export', 'summary'] },
        evidenceId: { type: 'string' }, paperId: { type: 'string' }, source: { type: 'string' }, quote: { type: 'string' }, locator: { type: 'string' }, page: { type: 'integer', minimum: 0 },
        relation: { type: 'string', enum: ['supports', 'contradicts', 'neutral', 'unclear'] }, strength: { type: 'string', enum: ['low', 'moderate', 'high'] },
        claimId: { type: 'string' }, projectId: { type: 'string' }, tags: { type: 'array', items: { type: 'string' } }, aiDistilled: { type: 'boolean' }, limitations: { type: 'string' }, notes: { type: 'string' },
        verify: { type: 'boolean', description: 'Check the quote against the local linked paper text index on add/update.' }, patch: { type: 'object', additionalProperties: true }, query: { type: 'string' }, limit: { type: 'integer', minimum: 1, maximum: 500, default: 100 },
        format: { type: 'string', enum: ['markdown', 'json', 'csv'] }, output: { type: 'string' },
      },
      required: ['action'],
    },
    timeoutMs: 60000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'add') { const { action, ...input } = args; return { action: 'add', ...(await addEvidence(root, input)) }; }
      if (args.action === 'list') return { action: 'list', ...(await listEvidence(root, { projectId: args.projectId, paperId: args.paperId, claimId: args.claimId, relation: args.relation, tag: args.tags?.[0], query: args.query, limit: args.limit || 100 })) };
      if (args.action === 'get') return { action: 'get', ...(await getEvidence(root, args.evidenceId)) };
      if (args.action === 'update') return { action: 'update', ...(await updateEvidence(root, args.evidenceId, args.patch || {})) };
      if (args.action === 'verify') return { action: 'verify', ...(await verifyEvidence(root, args)) };
      if (args.action === 'delete') return { action: 'delete', ...(await deleteEvidence(root, args.evidenceId)) };
      if (args.action === 'export') return { action: 'export', ...(await exportEvidence(root, args)) };
      if (args.action === 'summary') return { action: 'summary', ...(await evidenceSummary(root)) };
      fail('INVALID_INPUT', 'Unknown research_evidence action.');
    },
  });

  const protocol = tool({
    name: 'research_protocol',
    description: 'Versioned experimental protocol / lab notebook in .research-suite/protocols/: title, project/design links, status, objective, hypothesis, materials, ordered steps, parameters and notes; updates create revision snapshots; deviations record description/reason/impact/action/date/by; Markdown or JSON export. Local researcher-entered records, not certified compliance documents.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['create', 'list', 'get', 'update', 'deviation', 'export'] },
        protocolId: { type: 'string' }, title: { type: 'string' }, projectId: { type: 'string' }, designId: { type: 'string' }, status: { type: 'string', enum: ['draft', 'active', 'completed', 'archived'] },
        objective: { type: 'string' }, hypothesis: { type: 'string' }, materials: { type: 'array', items: { type: 'string' } }, steps: { type: 'array', items: { type: 'string' } }, parameters: { type: 'object', additionalProperties: true }, notes: { type: 'string' },
        patch: { type: 'object', additionalProperties: true }, revisionNote: { type: 'string' }, description: { type: 'string' }, reason: { type: 'string' }, impact: { type: 'string' }, action: { type: 'string' }, recordedBy: { type: 'string' }, occurredAt: { type: 'string' },
        query: { type: 'string' }, limit: { type: 'integer', minimum: 1, maximum: 500, default: 100 }, format: { type: 'string', enum: ['markdown', 'json'] }, output: { type: 'string' },
      },
      required: ['action'],
    },
    timeoutMs: 60000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'create') { const { action, ...input } = args; return { action: 'create', ...(await createProtocol(root, input)) }; }
      if (args.action === 'get') return { action: 'get', ...(await getProtocol(root, args.protocolId)) };
      if (args.action === 'list') return { action: 'list', ...(await listProtocols(root, { query: args.query, projectId: args.projectId, status: args.status, limit: args.limit || 100 })) };
      if (args.action === 'update') return { action: 'update', ...(await updateProtocol(root, args.protocolId, args.patch || {})) };
      if (args.action === 'deviation') return { action: 'deviation', ...(await addDeviation(root, args.protocolId, args)) };
      if (args.action === 'export') return { action: 'export', ...(await exportProtocol(root, args.protocolId, args)) };
      fail('INVALID_INPUT', 'Unknown research_protocol action.');
    },
  });

  const proposal = tool({
    name: 'research_proposal',
    description: 'Structured grant/project/thesis proposal workspace in .research-suite/proposals/: title/type/funder/call/deadline/amount/duration/summary/keywords, ordered sections (default grant template), create/list/get/update/upsert/delete sections, placeholder + empty-section preflight, Markdown or DOCX export. Local draft only; never submits to funders or verifies eligibility.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['create', 'list', 'get', 'update', 'section_upsert', 'section_delete', 'preflight', 'export'] },
        proposalId: { type: 'string' }, sectionId: { type: 'string' }, title: { type: 'string' }, subtitle: { type: 'string' }, type: { type: 'string', enum: ['grant', 'project', 'thesis', 'other'] }, status: { type: 'string', enum: ['idea', 'draft', 'internal_review', 'submitted', 'funded', 'rejected', 'archived'] },
        funder: { type: 'string' }, call: { type: 'string' }, deadline: { type: 'string' }, amount: { type: 'string' }, duration: { type: 'string' }, projectId: { type: 'string' }, designId: { type: 'string' }, summary: { type: 'string' }, keywords: { type: 'array', items: { type: 'string' } }, notes: { type: 'string' },
        sections: { type: 'array', items: { type: 'object', additionalProperties: true } }, content: { type: 'string' }, position: { type: 'integer', minimum: 1 }, patch: { type: 'object', additionalProperties: true }, query: { type: 'string' }, limit: { type: 'integer', minimum: 1, maximum: 500, default: 100 }, format: { type: 'string', enum: ['markdown', 'docx'] }, output: { type: 'string' },
      },
      required: ['action'],
    },
    timeoutMs: 180000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'create') { const { action, ...input } = args; return { action: 'create', ...(await createProposal(root, input)) }; }
      if (args.action === 'list') return { action: 'list', ...(await listProposals(root, { query: args.query, projectId: args.projectId, status: args.status, limit: args.limit || 100 })) };
      if (args.action === 'get') return { action: 'get', ...(await getProposal(root, args.proposalId)) };
      if (args.action === 'update') return { action: 'update', ...(await updateProposal(root, args.proposalId, args.patch || {})) };
      if (args.action === 'section_upsert') return { action: 'section_upsert', ...(await upsertProposalSection(root, args.proposalId, args)) };
      if (args.action === 'section_delete') return { action: 'section_delete', ...(await deleteProposalSection(root, args.proposalId, args.sectionId)) };
      if (args.action === 'preflight') return { action: 'preflight', ...(await preflightProposal(root, args.proposalId)) };
      if (args.action === 'export') return { action: 'export', ...(await exportProposal(root, args.proposalId, args, { config, signal: exec.signal })) };
      fail('INVALID_INPUT', 'Unknown research_proposal action.');
    },
  });

  const lab = tool({
    name: 'research_lab',
    description: 'Local lab collaboration and handoff workspace in .research-suite/lab/: tasks with owner/due/priority/status/notes/links, decisions with rationale/alternatives/impact, failures with what-tried/symptom/cause/resolution/lesson, handoff Markdown combining project context/tasks/decisions/failures/logs, and CRediT contributor matrices with Markdown+JSON export. Statuses are local records; verify before relying on them.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['task_add', 'task_update', 'task_list', 'decision_add', 'failure_add', 'handoff', 'contribution_set', 'contribution_list', 'contribution_export'] },
        taskId: { type: 'string' }, projectId: { type: 'string' }, title: { type: 'string' }, owner: { type: 'string' }, due: { type: 'string' },
        priority: { type: 'string', enum: ['low', 'normal', 'high', 'urgent'] }, status: { type: 'string', enum: ['todo', 'doing', 'blocked', 'done'] },
        notes: { type: 'string' }, links: { type: 'array', items: { type: 'string' } }, patch: { type: 'object', additionalProperties: true }, limit: { type: 'integer', minimum: 1, maximum: 500, default: 100 },
        rationale: { type: 'string' }, alternatives: { type: 'array', items: { type: 'string' } }, impact: { type: 'string' }, decidedBy: { type: 'string' }, date: { type: 'string' },
        whatTried: { type: 'string' }, symptom: { type: 'string' }, cause: { type: 'string' }, resolution: { type: 'string' }, lesson: { type: 'string' }, tags: { type: 'array', items: { type: 'string' } },
        output: { type: 'string' }, manuscriptId: { type: 'string' },
        contributors: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Each: {name, roles:[credited roles], affiliation?, notes?}. Roles are CRediT keys such as conceptualization, methodology, software, formal_analysis, writing_original_draft, writing_review_editing.' },
      },
      required: ['action'],
    },
    timeoutMs: 60000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'task_add') { const { action, ...input } = args; return { action: 'task_add', ...(await addTask(root, input)) }; }
      if (args.action === 'task_update') return { action: 'task_update', ...(await updateTask(root, args.taskId, args.patch || {})) };
      if (args.action === 'task_list') return { action: 'task_list', ...(await listTasks(root, { projectId: args.projectId, status: args.status, owner: args.owner, limit: args.limit || 100 })) };
      if (args.action === 'decision_add') { const { action, ...input } = args; return { action: 'decision_add', ...(await addDecision(root, input)) }; }
      if (args.action === 'failure_add') { const { action, ...input } = args; return { action: 'failure_add', ...(await addFailure(root, input)) }; }
      if (args.action === 'handoff') return { action: 'handoff', ...(await generateHandoff(root, args)) };
      if (args.action === 'contribution_set') return { action: 'contribution_set', ...(await setContributions(root, args)) };
      if (args.action === 'contribution_list') return { action: 'contribution_list', ...(await listContributions(root, { projectId: args.projectId, manuscriptId: args.manuscriptId })) };
      if (args.action === 'contribution_export') return { action: 'contribution_export', ...(await exportContributions(root, args)) };
      fail('INVALID_INPUT', 'Unknown research_lab action.');
    },
  });

  const downloadTool = tool({
    name: 'research_download',
    description: 'Download a legitimately accessible open-access PDF into the suite\'s own local paper library (workspace .research-suite/papers/files/) and index its text when Python extraction is available. Resolves metadata by paperId, DOI, arXiv ID or supplied paper metadata. It never bypasses paywalls or CAPTCHAs; records without an OA PDF fail with NO_OPEN_ACCESS. Use an explicit pdfUrl only for a PDF you may legitimately access.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        paperId: { type: 'string', description: 'Existing local library paper id.' },
        paper: { type: 'object', additionalProperties: true, description: 'Metadata for a new paper to add and download.' },
        doi: { type: 'string' }, arxivId: { type: 'string' }, pdfUrl: { type: 'string', description: 'Optional explicit open-access PDF URL.' },
        force: { type: 'boolean', default: false }, indexText: { type: 'boolean', default: true },
        timeoutMs: { type: 'integer', minimum: 1000, maximum: 300000, default: 120000 },
        maxBytes: { type: 'integer', minimum: 1024, maximum: 200000000, default: 83886080 },
      },
      required: [],
    },
    timeoutMs: 240000, kind: 'read',
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      try {
        return await downloadPaper(rootOf(exec), args, { fetchImpl, signal: exec.signal, config: extractConfig });
      } catch (error) {
        if (error?.attempts) {
          const wrapped = new (class extends Error {}) (`${error.code || 'DOWNLOAD_FAILED'}: ${error.message}`);
          wrapped.code = error.code; wrapped.attempts = error.attempts; throw wrapped;
        }
        throw error;
      }
    },
  });

  const scholar = tool({
    name: 'research_scholar',
    description: 'Configurable scholarly web connectors plus local-library import. Search Google Scholar via SerpAPI (config.serpApiKey/SERPAPI_API_KEY) or direct/user-configured Scholar web bases/mirrors (PROVIDER_BLOCKED on verification; never bypassed), search CNKI public endpoint (may be blocked by verification), or get handoff links. Import normalized results into the local paper library, optionally acquire OA PDFs; import RIS/RefWorks/BibTeX records (e.g. official CNKI exports); import a workspace or base64 PDF (e.g. a CNKI PDF you are entitled to download) with SHA-256 integrity and text indexing. No CAPTCHA, paywall or institution-access bypass.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['search', 'import', 'import_records', 'import_pdf', 'links', 'status'] },
        provider: { type: 'string', enum: ['google_scholar', 'google_scholar_web', 'cnki'], description: 'google_scholar=SerpAPI key; google_scholar_web=public HTML or configured mirror; cnki=CNKI public search endpoint.' },
        query: { type: 'string' }, limit: { type: 'integer', minimum: 1, maximum: 20, default: 10 },
        yearFrom: { type: 'integer', minimum: 1800, maximum: 2200 }, yearTo: { type: 'integer', minimum: 1800, maximum: 2200 },
        baseUrl: { type: 'string', description: 'Optional public base URL for a Scholar mirror or CNKI-compatible endpoint.' },
        baseUrls: { type: 'array', items: { type: 'string' }, description: 'Optional public Scholar/mirror base URLs; tried in order.' },
        items: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Normalized search results to save into the local paper library.' },
        item: { type: 'object', additionalProperties: true }, acquire: { type: 'boolean', description: 'On import, try to download an OA PDF when a candidate URL exists.' },
        indexText: { type: 'boolean', description: 'Extract PDF text index after download/import.' },
        content: { type: 'string', description: 'RIS, RefWorks or BibTeX record text (e.g. official CNKI export).' },
        format: { type: 'string', enum: ['auto', 'ris', 'refworks', 'bibtex'] },
        path: { type: 'string', description: 'Workspace PDF path for import_pdf.' },
        base64: { type: 'string', description: 'Base64 PDF content for import_pdf (used by the cockpit upload).' }, filename: { type: 'string' },
        title: { type: 'string' }, authors: { type: 'array', items: { type: 'string' } }, year: { type: 'integer', minimum: 0, maximum: 9999 },
        venue: { type: 'string' }, doi: { type: 'string' }, arxivId: { type: 'string' }, url: { type: 'string' }, openAccessUrl: { type: 'string' },
        tags: { type: 'array', items: { type: 'string' } }, metadata: { type: 'object', additionalProperties: true },
      },
      required: ['action'],
    },
    timeoutMs: 300000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'search') return { action: 'search', ...(await searchScholarWeb(root, args, { config, fetchImpl, signal: exec.signal })) };
      if (args.action === 'import') return { action: 'import', ...(await importScholarItems(root, args, { config, fetchImpl, signal: exec.signal })) };
      if (args.action === 'import_records') return { action: 'import_records', ...(await importScholarRecords(root, args, { config, fetchImpl, signal: exec.signal })) };
      if (args.action === 'import_pdf') return { action: 'import_pdf', ...(await importLocalPdf(root, args, { config, signal: exec.signal })) };
      if (args.action === 'links') return { action: 'links', ...scholarLinks(args, { config }) };
      if (args.action === 'status') return { action: 'status', ...scholarStatus({ config }) };
      fail('INVALID_INPUT', 'Unknown research_scholar action.');
    },
  });

  const log = tool({
    name: 'research_log',
    description: 'Record or retrieve the research log (append-only .research-suite/logs.jsonl): notes, decisions, readings, meetings, experiments, ideas, todos, results and errors.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['add', 'list', 'search'] },
        projectId: { type: 'string' }, kind: { type: 'string', enum: ['note', 'decision', 'experiment', 'reading', 'meeting', 'idea', 'todo', 'result', 'error'] },
        title: { type: 'string' }, content: { type: 'string' }, tags: { type: 'array', items: { type: 'string' } },
        query: { type: 'string' }, limit: { type: 'integer', minimum: 1, maximum: 200, default: 20 }, offset: { type: 'integer', minimum: 0, default: 0 },
      },
      required: ['action'],
    },
    timeoutMs: 30000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'add') return { action: 'add', entry: await addLog(root, args) };
      if (args.action === 'list') return { action: 'list', entries: await listLogs(root, args) };
      if (args.action === 'search') return { action: 'search', entries: await searchLogs(root, args) };
      fail('INVALID_INPUT', 'Unknown research_log action.');
    },
  });

  const claim = tool({
    name: 'research_claim',
    description: 'Maintain a research claim/evidence ledger: add a claim with status, confidence and evidence passages, or list claims by project/status.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['add', 'list'] },
        projectId: { type: 'string' }, text: { type: 'string' },
        status: { type: 'string', enum: ['hypothesis', 'supported', 'contested', 'refuted'] },
        confidence: { type: 'integer', minimum: 1, maximum: 5 },
        evidence: { type: 'array', items: { type: 'object', additionalProperties: true } },
        limit: { type: 'integer', minimum: 1, maximum: 500, default: 100 },
      },
      required: ['action'],
    },
    timeoutMs: 30000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'add') return { action: 'add', claim: await addClaim(root, args) };
      if (args.action === 'list') return { action: 'list', claims: await listClaims(root, args) };
      fail('INVALID_INPUT', 'Unknown research_claim action.');
    },
  });

  const experiment = tool({
    name: 'research_experiment',
    description: 'Record an experiment protocol/status/result in the workspace: hypothesis, design, variables, metrics, status, results and conclusion; supports add, update and list.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['add', 'update', 'list'] },
        projectId: { type: 'string' }, experimentId: { type: 'string' }, title: { type: 'string' },
        hypothesis: { type: 'string' }, design: { type: 'string' },
        variables: { type: 'array', items: { type: 'string' } }, metrics: { type: 'array', items: { type: 'string' } },
        status: { type: 'string', enum: ['planned', 'running', 'completed', 'failed', 'abandoned'] },
        results: { type: 'string' }, conclusion: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 500, default: 100 },
      },
      required: ['action'],
    },
    timeoutMs: 30000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      if (args.action === 'add') return { action: 'add', experiment: await addExperiment(root, args) };
      if (args.action === 'update') return { action: 'update', experiment: await updateExperiment(root, requireString(args.experimentId, 'experimentId'), args) };
      if (args.action === 'list') return { action: 'list', experiments: await listExperiments(root, args) };
      fail('INVALID_INPUT', 'Unknown research_experiment action.');
    },
  });

  const similarity = tool({
    name: 'research_similarity',
    description: 'Local lexical-similarity triage of a draft against user-supplied sources (inline texts or text files). Returns overlap ratios and suspicious passages. This is NOT a Turnitin/CNKI/iThenticate report and cannot prove plagiarism.',
    parameters: {
      type: 'object', additionalProperties: false,
      properties: {
        text: { type: 'string', description: 'Draft text to inspect.' },
        path: { type: 'string', description: 'Alternatively, a workspace text/markdown path to inspect.' },
        sources: { type: 'array', items: { type: 'object', additionalProperties: true }, description: 'Objects with id/label/text.' },
        source_paths: { type: 'array', items: { type: 'string' }, description: 'UTF-8 text paths to compare against.' },
        shingle_size: { type: 'integer', minimum: 3, maximum: 12, default: 6 },
        top: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
      },
      required: [],
    },
    timeoutMs: 120000,
    render: value => truncateJson(value),
    execution: async (args, exec) => {
      const root = rootOf(exec);
      let text = args.text;
      if (!text && args.path) text = await readFile(path.resolve(root, requireString(args.path, 'path')), 'utf8');
      if (!text) fail('INVALID_INPUT', 'Provide text or path.');
      const sources = Array.isArray(args.sources) ? args.sources.map(source => ({ ...source })) : [];
      if (Array.isArray(args.source_paths)) {
        for (const sourcePath of args.source_paths) {
          const absolute = path.resolve(root, requireString(sourcePath, 'source_paths[]'));
          sources.push({ id: sourcePath, label: path.basename(absolute), text: await readFile(absolute, 'utf8') });
        }
      }
      return similarityReport(text, sources, { n: args.shingle_size || 6, top: args.top || 10 });
    },
  });

  return [search, queries, read, cite, verify, bib, ingest, venue, library, downloadTool, scholar, repro, idea, data, plot, manuscript, review, design, dataset, submission, report, knowledge, citations, evidence, protocol, proposal, lab, project, log, claim, experiment, similarity];
}
