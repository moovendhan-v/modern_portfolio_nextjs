import { Client } from '@notionhq/client';

// No check at import time: it would fail the whole build where the key is not set
// (for example deploy previews). Each API route handles its own request errors.
export const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});
