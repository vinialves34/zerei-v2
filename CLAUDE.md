# Zerei V2

Registro de jogos zerados. Vue 3 + TypeScript na Vercel, dados no Firebase. Substitui a v1 em Laravel (`~/Projetos/zerei`), com as mesmas regras e o mesmo visual.

## Restrições

- **Só planos gratuitos** (Firebase Spark, Vercel Hobby). Não use Cloud Functions nem Cloud Storage do Firebase: exigem plano pago. Da capa guarda-se só o link.
- O link de atribuição à RAWG no rodapé é obrigatório.
- `RAWG_API_KEY` só existe em `api/`. Nada com segredo leva o prefixo `VITE_`.

## Arquitetura

| Pasta | Papel |
| --- | --- |
| `src/domain` | Regras puras. Não importa Vue nem Firebase |
| `src/data` | Leitura e gravação no Firestore; recebe `db` e `uid` |
| `src/stores` | `auth` (login e liberação), `library` (todos os dados em memória), `flash` |
| `src/composables`, `src/components`, `src/views` | Interface; chama as stores, nunca `src/data` direto (exceto a busca da RAWG) |
| `api/rawg-search.ts` | Função da Vercel. O Vite a serve em desenvolvimento |
| `firestore.rules` | Autorização e validação de verdade; a validação da tela é só conveniência |

Todos os dados do usuário são carregados ao entrar; busca, ordenação, paginação e relatórios rodam no navegador.

## Regras que não podem se perder

- `completed` só é definido por `registerPlaythrough`. Ao remover a última zerada, o jogo volta a `backlog`.
- Pontos, nível e conquistas são calculados, nunca gravados. Rejogadas valem metade; meta batida vale 300.
- `completedAt` é texto `AAAA-MM-DD`, no fuso de São Paulo. Não converta para `Date` com hora local.
- Remover um jogo precisa apagar as suas zeradas: o Firestore não faz cascata.
- Enum novo em `src/domain/enums.ts` também entra em `firestore.rules`; `test:rules` falha se faltar.

## Convenções

- Interface, comentários e testes em português; nomes no código em inglês; URLs em português.
- Cores só pelos tokens de `src/assets/app.css` (`bg-surface`, `text-muted`, `bg-accent`…), para os dois temas funcionarem.
- Reutilize os componentes de `src/components/ui`. Ícones novos entram em `icons.ts`.
- Antes de concluir: `type-check`, `lint`, `test:unit` e, se mexeu em dados ou regras, `test:rules`.
