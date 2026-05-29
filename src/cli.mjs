#!/usr/bin/env node
// ci-change-orchestrator CLI — campaign planner + executor.
//
// Subcommands:
//   plan      <campaign.yml>  -> dry-run plan per repo
//   execute   <campaign.yml>  -> open PRs everywhere
//   status    <campaign.yml>  -> report PR state across the campaign

import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

const [,, cmd, configPath] = process.argv;
if (!cmd || !configPath) {
  console.error('Usage: cco <plan|execute|status> <campaign.yml>');
  process.exit(1);
}

const campaign = parse(readFileSync(configPath, 'utf-8'));
console.log(`\nCampaign: ${campaign.name}`);
console.log(`Intent:\n${campaign.intent}`);
console.log(`Targets: ${campaign.repos.length} repos`);

switch (cmd) {
  case 'plan':
    console.log('\n[plan] Invoking change-campaign-planner skill per repo...');
    // TODO: scan each repo, invoke Claude skill, save per-repo plans
    break;
  case 'execute':
    console.log('\n[execute] Opening PRs (--draft default)...');
    // TODO: use gh CLI or octokit to open PRs from saved plans
    break;
  case 'status':
    console.log('\n[status] Polling GitHub API for PR state...');
    // TODO: pull PR state for each repo, render summary table
    break;
  default:
    console.error(`Unknown command: ${cmd}`); process.exit(1);
}
