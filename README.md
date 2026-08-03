# Requisições de Compra — Uso e Consumo

App mobile (React Native + Expo) para colaboradores abrirem requisições de compra de uso e consumo, com aprovação por gestor de área ou gestor de TI, administração de usuários/categorias e relatórios com gráficos. Backend: Firebase (Authentication + Firestore).

## O que já está pronto

- Login com e-mail corporativo e senha (Firebase Authentication).
- Perfis de usuário com flags: `isManager` (gestor de área), `isITManager` (gestor de TI), `isAdmin`.
- Admin: cadastro/inativação/exclusão de usuários e cadastro de categorias (com flag "exige aprovação de TI").
- Requisição com múltiplos itens (descrição, justificativa, quantidade, valor unitário), cálculo automático de subtotal e total.
- Roteamento de aprovação: categoria "Informática" (ou qualquer categoria marcada como `requiresITApproval`) vai para o gestor de TI; demais categorias vão para o gestor da área do solicitante.
- Reprovação com justificativa obrigatória.
- Cancelamento pelo solicitante enquanto a requisição estiver pendente.
- Exportação em PDF da requisição aprovada, com nome/cargo do gestor aprovador e data/hora (assinatura simples, sem certificado digital).
- Relatórios por período (diário/semanal/mensal/anual), com total geral, linha do tempo de gasto e comparativos por categoria, usuário e área.
- Regras de segurança do Firestore (`firestore.rules`) aplicando esse controle de acesso no backend, não só na tela.

## Limitações importantes (leia antes de usar)

- Este projeto **não foi publicado nas lojas** (App Store / Google Play) nem hospedado — você recebe o código-fonte completo e pronto para rodar e publicar por conta própria (veja "Publicar nas lojas" abaixo).
- A "assinatura do gestor" no PDF é **simples** (nome, cargo e data/hora impressos), sem certificado digital — conforme combinado.
- Excluir um usuário no app remove o **perfil** dele no Firestore (ele deixa de conseguir usar o sistema). Para apagar também o **login** dele no Firebase Authentication, é preciso usar o Admin SDK (Cloud Function) ou excluir manualmente em Firebase Console > Authentication — o SDK do cliente não tem permissão para apagar contas de terceiros.
- Notificações push (avisar o gestor que há uma requisição pendente, avisar o solicitante que foi aprovada/reprovada) não estão implementadas nesta versão. É um bom próximo passo (Firebase Cloud Messaging).

## Pré-requisitos

- Node.js 18+ e npm.
- Conta gratuita no [Firebase](https://console.firebase.google.com).
- App **Expo Go** no celular (para testar rápido) ou Android Studio / Xcode para emuladores.

## 1. Criar o projeto no Firebase

1. Acesse o [Firebase Console](https://console.firebase.google.com) e crie um novo projeto.
2. Em **Build > Authentication**, clique em "Começar" e ative o provedor **E-mail/senha**.
3. Em **Build > Firestore Database**, clique em "Criar banco de dados" (modo produção, escolha a região mais próxima, ex: `southamerica-east1`).
4. Em **Configurações do projeto > Seus apps**, clique no ícone `</>` (Web) para registrar um app Web (mesmo sendo um app mobile, o SDK JS do Firebase usa a config de app Web). Copie os valores de `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId` e `appId`.

## 2. Configurar o projeto

```bash
cd requisicoes-app
npm install
cp .env.example .env
```

Abra o `.env` e preencha com os valores copiados do Firebase (prefixo `EXPO_PUBLIC_` já está nos nomes das variáveis).

## 3. Publicar as regras de segurança e índices do Firestore

Instale a CLI do Firebase (uma vez só, globalmente):

```bash
npm install -g firebase-tools
firebase login
firebase init firestore   # aponte para o projeto criado; aceite usar firestore.rules e firestore.indexes.json já existentes
firebase deploy --only firestore:rules,firestore:indexes
```

## 4. Criar o primeiro administrador (você)

Como só um administrador pode cadastrar usuários dentro do app, o **primeiro** administrador precisa ser criado manualmente:

1. No Firebase Console > Authentication > Users, clique em "Add user" e crie sua conta com seu e-mail corporativo e uma senha.
2. Copie o **UID** gerado para esse usuário.
3. No Firebase Console > Firestore Database, crie manualmente a coleção `users` com um documento cujo **ID do documento seja esse UID**, com os campos:

```json
{
  "uid": "COLE_O_UID_AQUI",
  "name": "Seu Nome",
  "email": "seu.email@suaempresa.com",
  "area": "TI",
  "isManager": false,
  "isITManager": true,
  "isAdmin": true,
  "active": true,
  "createdAt": 1737300000000
}
```

Depois disso, você faz login normalmente pelo app e passa a cadastrar os demais usuários e categorias pela tela de Admin.

## 5. Rodar o app

```bash
npm start
```

Escaneie o QR Code com o app **Expo Go** (Android) ou a câmera (iOS) para testar no celular, ou pressione `a`/`i` no terminal para abrir em um emulador Android/iOS.

## 6. Publicar nas lojas (quando estiver pronto)

Este projeto usa Expo, então o caminho recomendado é o **EAS Build**:

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android   # gera o .aab para a Play Store
eas build --platform ios       # gera o .ipa para a App Store (requer conta Apple Developer)
```

Depois use `eas submit` ou envie manualmente pelo Google Play Console / App Store Connect.

## Estrutura do projeto

```
requisicoes-app/
  App.tsx
  firestore.rules
  firestore.indexes.json
  src/
    config/firebase.ts        # inicialização do Firebase
    types/                    # tipos TypeScript (User, Category, Requisition...)
    contexts/AuthContext.tsx  # login/logout, carrega o perfil do usuário
    navigation/                # abas por papel (usuário, gestor, admin)
    screens/
      auth/                   # login
      requisitions/           # nova requisição, lista, detalhe
      approvals/              # fila de aprovação do gestor
      admin/                  # usuários e categorias
      reports/                # relatórios e gráficos
      profile/
    services/                 # toda a lógica de acesso ao Firestore/Auth/PDF
    components/
    utils/
```

## Próximos passos sugeridos

- Notificações push (Firebase Cloud Messaging) para avisar o gestor de uma nova requisição pendente e o solicitante da decisão.
- Migrar criação/exclusão de usuários para uma Cloud Function com Admin SDK (mais seguro e permite excluir o login de fato, não só o perfil).
- Adicionar upload de anexos/orçamentos nos itens da requisição (Firebase Storage).
- Exportar relatórios completos em PDF/Excel, além dos gráficos na tela.
