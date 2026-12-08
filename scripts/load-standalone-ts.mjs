// 載入只有型別相依的正式模組，供 Node.js 腳本直接驗證其行為。
import fs from 'node:fs';
import ts from 'typescript';

export async function loadStandaloneTs(file) {
  const source = fs.readFileSync(new URL(file, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  });
  return import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
}
