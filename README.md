# Vértice

Protótipo inicial de uma rede social para atletas e pessoas que frequentam academia. Esta primeira versão concentra tudo em uma página de perfil esportivo.

## O que já funciona

- foto de perfil carregada localmente;
- edição temporária de nome, usuário, localização e bio;
- modalidades favoritas com filtro;
- personagem com três tipos físicos e três uniformes;
- marcos pessoais organizados por esporte;
- layout responsivo para celular, tablet e desktop;
- publicação automática no GitHub Pages.

Os dados são simulados e ainda não são persistidos. A estrutura poderá ser conectada ao Supabase em uma próxima etapa.

## Desenvolvimento local

Requer Node.js 22 ou superior e pnpm.

    pnpm install
    pnpm dev

O endereço local será exibido no terminal.

## Publicação

O fluxo em .github/workflows/deploy.yml publica a pasta estática gerada sempre que houver um push na branch main. No GitHub, ative Settings → Pages → Source → GitHub Actions.
