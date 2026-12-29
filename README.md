# Zerei V2

Plataforma web para registrar os jogos que você zerou ao longo do ano, acompanhar o histórico e manter uma lista do que pretende zerar.

É a segunda versão do [zerei](https://github.com/vinialves34/zerei): o Laravel com SQLite deu lugar a um front-end em Vue com os dados no Firebase, hospedado na Vercel. Tudo cabe nos planos gratuitos.

## Tecnologias

- [Vue 3](https://vuejs.org), Vue Router, Pinia, TypeScript e [Tailwind CSS 4](https://tailwindcss.com)
- [Firebase](https://firebase.google.com): login com Google e Firestore
- [Vercel](https://vercel.com): hospedagem e uma função que consulta a [RAWG](https://rawg.io)
- [Vitest](https://vitest.dev) para testes

## Desenvolvimento

Requisitos: Node.js 24.12 ou superior e Java 25 ou superior (os emuladores do Firebase usam).

```bash
npm install
```

Em um terminal, os emuladores, que substituem o Firebase de verdade:

```bash
npm run emulators
```

Em outro, a aplicação:

```bash
npm run dev
```

O login abre uma janela simulada do Google. Para liberar a conta criada nela, abra o Firestore em <http://127.0.0.1:4000> e crie um documento vazio em `allowedEmails` com o e-mail como id.

A busca de capas precisa de uma chave gratuita da [RAWG](https://rawg.io/apidocs) em `.env.local` (veja `.env.example`). Sem ela, a capa pode ser informada por link.

### Com um projeto de teste no Firebase

Para usar o login do Google e o Firestore de verdade sem tocar em produção, copie `.env.example` para `.env.staging.local`, preencha com a configuração do app web do projeto de teste e rode:

```bash
npm run dev:staging
```

Esse modo não usa os emuladores. O projeto precisa dos passos de [Firebase](#1-firebase), incluindo as regras publicadas.

## Testes

| Comando              | O que faz                                    |
| -------------------- | -------------------------------------------- |
| `npm run test:unit`  | regras de negócio e função da RAWG           |
| `npm run test:rules` | regras de segurança e gravações, no emulador |
| `npm run type-check` | tipos                                        |
| `npm run lint`       | lint                                         |

`test:rules` sobe os próprios emuladores. Com eles já abertos, use `npx vitest run --project rules`.

## Colocar no ar

### 1. Firebase

1. Crie um projeto no [console](https://console.firebase.google.com), no plano Spark.
2. Em **Authentication**, ative o provedor Google.
3. Em **Firestore**, crie o banco em `southamerica-east1`. A região não pode ser trocada depois.
4. Em **Configurações do projeto**, registre um app da Web e guarde a configuração.
5. Publique as regras de segurança:

```bash
npx firebase-tools@16 login
```

```bash
npm run deploy:rules -- --project ID_DO_PROJETO
```

### 2. Vercel

1. Importe o repositório do GitHub.
2. Cadastre as variáveis de `.env.example`.
3. Depois do primeiro deploy, adicione o domínio em **Authentication → Settings → Authorized domains** no Firebase.

### 3. Dados da v1

1. Entre uma vez no sistema. Vai aparecer "Acesso não liberado", e tudo bem: isso cria a sua conta.
2. No console do Firebase, em **Contas de serviço**, gere uma chave e salve como `service-account.json` nesta pasta (o Git a ignora).
3. Confira o que será importado e, se estiver certo, repita com `--write`. O script também libera o seu e-mail.

```bash
GOOGLE_APPLICATION_CREDENTIALS=service-account.json npm run import:v1 -- --project ID_DO_PROJETO --email SEU_EMAIL
```

4. Apague o arquivo e revogue a chave no console.

## Liberar outra pessoa

Crie no Firestore um documento vazio em `allowedEmails`, com o e-mail Google dela (em minúsculas) como id. Cada pessoa só enxerga os próprios dados.

## Licença

[MIT](https://opensource.org/licenses/MIT).
