/**
 * Copyright (c) Microsoft Corporation.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { test, expect } from './fixtures';
import fs from 'fs';
import path from 'path';
import os from 'os';

const BLOCK_MESSAGE = /Blocked by Web Inspector|NS_ERROR_FAILURE|net::ERR_BLOCKED_BY_CLIENT/g;

test('dnr rules works (string)', async ({ startClient, server }) => {
  const rules = [
    {
      'id': 1,
      'priority': 1,
      'action': { 'type': 'block' },
      'condition': { 'urlFilter': 'example.com', 'resourceTypes': ['main_frame', 'sub_frame', 'stylesheet', 'script', 'image', 'font', 'object', 'xmlhttprequest', 'ping', 'csp_report', 'media', 'websocket', 'webtransport', 'webbundle', 'other'] }
    }
  ];

  const { client } = await startClient({
    args: ['--dnr-rules', JSON.stringify(rules)]
  });

  const result = await client.callTool({
    name: 'browser_navigate',
    arguments: { url: 'https://example.com' }
  });
  expect(JSON.stringify(result)).toMatch(BLOCK_MESSAGE);
});

test('dnr rules works (file)', async ({ startClient }) => {
  const rules = [
    {
      'id': 1,
      'priority': 1,
      'action': { 'type': 'block' },
      'condition': { 'urlFilter': 'example.com', 'resourceTypes': ['main_frame', 'sub_frame', 'stylesheet', 'script', 'image', 'font', 'object', 'xmlhttprequest', 'ping', 'csp_report', 'media', 'websocket', 'webtransport', 'webbundle', 'other'] }
    }
  ];
  const rulesFile = path.join(os.tmpdir(), `dnr-rules-${test.info().workerIndex}.json`);
  fs.writeFileSync(rulesFile, JSON.stringify(rules));

  try {
    const { client } = await startClient({
      args: ['--dnr-rules-file', rulesFile]
    });

    const result = await client.callTool({
      name: 'browser_navigate',
      arguments: { url: 'https://example.com' }
    });
    expect(JSON.stringify(result)).toMatch(BLOCK_MESSAGE);
  } finally {
    fs.unlinkSync(rulesFile);
  }
});
