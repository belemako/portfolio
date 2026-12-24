import fs from 'node:fs';

const read = (file) =>
  JSON.parse(fs.readFileSync(new URL(`../data/${file}`, import.meta.url), 'utf8'));

// Read on every call so edits to the JSON files show up without a restart.
export const getProfile = () => read('profile.json');
export const getProjects = () => read('projects.json');
