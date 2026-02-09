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

import fs from 'fs';
import path from 'path';

export async function generateDNRExtension(rules: string, outputDir: string): Promise<string> {
  const extensionDir = path.join(outputDir, 'dnr-extension');
  await fs.promises.mkdir(extensionDir, { recursive: true });

  const manifest = {
    manifest_version: 3,
    name: 'Playwright DNR Extension',
    version: '1.0',
    permissions: ['declarativeNetRequest'],
    host_permissions: ['<all_urls>'],
    declarative_net_request: {
      rule_resources: [
        {
          id: 'ruleset_1',
          enabled: true,
          path: 'rules.json'
        }
      ]
    }
  };

  await fs.promises.writeFile(
      path.join(extensionDir, 'manifest.json'),
      JSON.stringify(manifest, null, 2)
  );

  await fs.promises.writeFile(
      path.join(extensionDir, 'rules.json'),
      rules
  );

  return extensionDir;
}
