---
paths:
  - 'package.json'
  - 'pnpm-lock.yaml'
  - 'pnpm-workspace.yaml'
---

<!-- LTeX: language=pt-BR -->

# Dependências (pnpm)

- `pnpm-lock.yaml` é gerado: nunca edite à mão; em conflito, regenere. CI instala com `--frozen-lockfile`.
- Versão do pnpm fixada em `packageManager` (`package.json`). No pnpm 11, configuração fica em `pnpm-workspace.yaml`: o campo `pnpm` do `package.json` e as opções não ligadas a autenticação do `.npmrc` não são lidos.
- Dependência nova da suíte entra com versão exata (`pnpm add -D -E`); as do app ficam como o template gerou até um PR de atualização.
- Script de build de dependência só entra por `allowBuilds`, autorizado por versão (`pacote@x.y.z || a.b.c: true`) depois de ler o script daquela versão; pacote sem script de instalação não entra na lista. Versão nova reprova com `ERR_PNPM_IGNORED_BUILDS`: leia o script dela e acrescente a versão.
- Vulnerabilidade em dependência transitiva cuja faixa declarada já aceita a versão corrigida: `pnpm update <nome>` (sem versão) e, se sobrar cópia antiga, `pnpm dedupe`; só o lockfile muda. Não use `pnpm audit --fix=update`: ele reescreve os especificadores das dependências do app no `package.json`. Fontes: [update](https://github.com/pnpm/pnpm.io/blob/main/versioned_docs/version-11.x/cli/update.md), [dedupe](https://github.com/pnpm/pnpm.io/blob/main/versioned_docs/version-11.x/cli/dedupe.md), [audit](https://github.com/pnpm/pnpm.io/blob/main/versioned_docs/version-11.x/cli/audit.md).
  - Se o `update` responder "Already up to date" com a versão antiga no lockfile: comportamento observado, não documentado e sem issue no pnpm/pnpm encontrada (pnpm 11.28.9, `minimatch` dois níveis abaixo de uma dependência direta: `typescript-eslint` → `@typescript-eslint/typescript-estree` → `minimatch`; uma resolução do zero escolheu a corrigida; registro no commit da #83). Contorno: override temporário `<nome>@<faixa>: <versão corrigida>` em `pnpm-workspace.yaml` (seletor com faixa: [overrides](https://github.com/pnpm/pnpm.io/blob/main/versioned_docs/version-11.x/settings/dependency-resolution.md#overrides)), `pnpm install`, remova o override e rode `pnpm install` de novo. A versão fica porque satisfaz a faixa do pai; o diff do lockfile deve mostrar só esse pacote, e o override não fica.
- Quando o pai fixa uma versão fora da corrigida (pin exato): `overrides` em `pnpm-workspace.yaml`, com o motivo e a condição de remoção no comentário, sem forçar versão maior.
- Quando o pai declara a dependência vulnerável mas nenhum arquivo publicado dele a usa (a string só aparece no `package.json` do pai e nada mais na árvore importa o pacote; prove com `grep` na pasta instalada): override `'<pai>><nome>': '-'` em `pnpm-workspace.yaml`, que remove a dependência ([overrides](https://github.com/pnpm/pnpm.io/blob/main/versioned_docs/version-11.x/settings/dependency-resolution.md#overrides)), com a prova e a condição de remoção no comentário. Isso vem antes da exceção: remove o código em vez de aceitar o risco. O diff do lockfile só pode ter remoções. Exemplo: `drizzle-kit` → `@esbuild-kit/esm-loader` (#86).
- Sem versão corrigida (ou só numa maior), e com o código vulnerável comprovadamente inalcançável: exceção em `audit.ignore` só para aquele GHSA, com o motivo e a condição de saída no comentário e `# expires AAAA-MM-DD, #<issue>` na linha (até 30 dias, conferido por `pnpm check`); a issue cita o GHSA, que é como o `pnpm alerts:untracked` a reconhece. Nunca `--ignore-unfixable`, `--audit-level` menor nem `continue-on-error`; o alerta do Dependabot fica aberto.
- Versão maior é decisão humana: ler as notas de versão e medir o impacto antes de atualizar. Conferir _peer dependencies_ (ex.: `typescript-eslint` limita a versão do TypeScript).
