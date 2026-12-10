import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const base = process.env.BASE_PATH || '/';
const ownerEdition = process.env.ATLAS_OWNER_EDITION === '1';
const privateFile = name => readFileSync(new URL('./.owner-edition/' + name, import.meta.url));
const edition = ownerEdition ? {
  ...JSON.parse(privateFile('edition.json')),
  careerOpportunities: JSON.parse(privateFile('career-opportunities.json')),
  jobRelevance: JSON.parse(privateFile('job-relevance.json')),
  companyEvaluations: JSON.parse(privateFile('company-evaluations.json'))
} : null;

export default defineConfig({
  base,
  define: { __ATLAS_EDITION__: edition ? JSON.stringify(edition) : 'null' },
  plugins: ownerEdition ? [{
    name: 'owner-housing-art',
    generateBundle() {
      this.emitFile({type:'asset', fileName:'assets/owner-home.webp', source:privateFile('home.webp')});
    }
  }] : [],
  build: { outDir:'dist', emptyOutDir:true }
});
