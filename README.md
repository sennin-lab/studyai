# StudyMate AI

中高生向けの AI 学習・クラス連携アプリです。
React + TypeScript + Vite / Tailwind CSS / Framer Motion（Material Design 3 の考え方）/ Supabase（認証・DB・Storage）/ Groq API（Edge Function 経由）。

## 画面
| パス | 内容 |
| --- | --- |
| `/welcome` | 新規登録・ログイン |
| `/` | ホーム：所属クラスの一覧、時間割・お知らせ・お問い合わせ・AI への入口 |
| `/classrooms/:id` | クラス：ワークスペース / 課題 / クラスからのお知らせ |
| `/classrooms/:id/docs/:docId` | ワークスペースのシート（カードボード。ドラッグで並べ替え、自動保存） |
| `/timetable` | 時間割（AI作成・今日のコマ・2週間表） |
| `/timer` | 集中タイマー |
| `/ai` | AI先生・4択クイズ・暗記カード |
| `/announcements` | 所属するすべてのクラスのお知らせ |
| `/inquiry` | お問い合わせ |

## セットアップ
1. Supabase で新しいプロジェクトを作成
2. **Authentication → Providers → Email** を有効化（開発中は「Confirm email」をオフにすると、登録後すぐ使えます）
3. SQL Editor で `supabase/schema.sql` を実行
4. Groq の API キーを Edge Function の secret に設定
   ```bash
   supabase secrets set GROQ_API_KEY=your_groq_api_key
   supabase functions deploy groq
   ```
5. `.env.example` を `.env` にコピーし、`VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` を設定
6. `npm install` → `npm run dev`

### クラスの使い方
- **作成**：ホームの「クラスに参加・作成」→「新しく作成」。作成者が担当（先生）になります。
- **参加**：担当者に表示される6文字の招待コードを入力します。
- **課題・お知らせの投稿**：担当者だけがクラス画面の右下ボタンから投稿できます。

## モックモード（Supabase / Groq なしで動かす）
`.env` に `VITE_MOCK_MODE=true` を設定すると、ブラウザ内のデータと模擬AIで動きます。
- 認証は誰でも入れるデモ用です。デモクラス「DEMO01」が最初から入っています。
- データは localStorage に保存され、ヘッダーの「データ初期化」で消せます。
- AI の応答は固定のサンプルです。RLS やファイル保存の挙動は再現しません。

## Render へのデプロイ（Static Site）
- Build Command：`npm install && npm run build`
- Publish Directory：`dist`
- Rewrite：`/*` → `/index.html`（Rewrite）
- 環境変数：`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` / `VITE_MOCK_MODE=false`
- Supabase の **URL Configuration** に Render の URL を追加してください。

## 構成
```text
supabase/
├── schema.sql                 テーブル・RLS・RPC（クラス作成・参加）・Storage
└── functions/groq/index.ts    Groq API プロキシ
src/
├── components/
│   ├── ui/          Material 3 風の共通部品（ボタン・チップ・タブ・ダイアログ・FAB・入力欄）
│   ├── layout/      AppShell（上部アプリバー・ドロワー・ナビゲーションバー）
│   ├── auth/        新規登録・ログイン
│   ├── home/        クラス一覧・参加/作成ダイアログ
│   ├── classroom/   課題・お知らせ・投稿ダイアログ
│   ├── workspace/   ワークスペース一覧・シート（カードボード）
│   ├── inquiry/     お問い合わせ
│   ├── timetable/ tutor/ study/ timer/   学習機能
├── contexts/        認証・学習状態
├── hooks/           データ取得・保存（クラス、課題、お知らせ、ドキュメント、問い合わせ など）
├── lib/             Supabase クライアント（モック切替）・モックデータ・モーション定義
├── services/        AI 呼び出し・localStorage ミドルウェア
├── pages/           画面
└── App.tsx          ルーティングと認証ガード
```

## 注意
- `VITE_SUPABASE_ANON_KEY` は公開されても RLS で守られる前提です。`GROQ_API_KEY` はフロントに入れないでください。
- 以前の版の Supabase プロジェクトを使う場合は、テーブル構成が変わっているため新しいプロジェクトを推奨します。
