import path from 'node:path';
import { createResearchTools } from './lib/tools.js';
import { researchSkillRegistrations } from './lib/skills.js';
import { registerResearchUiBridge } from './lib/ui-bridge.js';

export const name = 'research-suite';
export const inject = ['tools', 'skills'];

export function apply(ctx, config = {}) {
  const extractConfig = { pythonPath: config.pythonPath };
  const resolveRoot = (exec) => {
    try {
      const wd = ctx.get('workingDirectory');
      if (wd && exec?.agent?.session) {
        const root = wd.get(exec.agent.session);
        if (root) return root;
      }
    } catch {
      // Fall through to the configured/default directory when no live Session is attached.
    }
    if (typeof config.workspaceRoot === 'string' && config.workspaceRoot.trim()) return path.resolve(config.workspaceRoot);
    try {
      const wd = ctx.get('workingDirectory');
      if (wd?.defaultDirectory) return wd.defaultDirectory;
    } catch {
      // The optional service may not exist in a test or minimal host.
    }
    return process.cwd();
  };
  const tools = createResearchTools({
    config,
    resolveRoot,
    fetchImpl: typeof config.fetchImpl === 'function' ? config.fetchImpl : (...args) => globalThis.fetch(...args),
    extractConfig,
  });
  for (const definition of tools) ctx.tools.register(definition);
  for (const registration of researchSkillRegistrations()) ctx.skills.register(registration);
  if (typeof ctx.effect === 'function') {
    ctx.effect(() => registerResearchUiBridge(ctx, { config }), 'research-suite: local cockpit RPC');
  }
}

export { createResearchTools } from './lib/tools.js';
