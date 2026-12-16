# StudyMate AI

中高生向けの AI 学習＆スケジュール管理アプリです。
React + TypeScript + Vite / Tailwind CSS / Framer Motion / Supabase（DB・認証・Storage）/ Groq API（Edge Function 経由）。

## セットアップ

### 1. Supabase
1. プロジェクトを作成し、**Authentication → Providers → Anonymous sign-ins を有効化**
2. SQL Editor で `supabase/schema.sql` を実行
3. 先生用のデータ（課題・お知らせ）は Table Editor などから追加できます

### 2. Groq（Edge Function）
```bash
supabase secrets set GROQ_API_KEY=your_groq_api_key
supabase functions deploy groq
```

### 3. フロントエンド
```bash
npm install
cp .env.example .env   # VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY を設定
npm run dev
```

ビルド: `npm run build`

### モックモード（Supabase / Groq なしで動かす）
`.env` に次を設定すると、外部サービスを使わずにブラウザ内で動作します。ログインやAPIキーは不要です。

```bash
VITE_MOCK_MODE=true
```

- データは `localStorage` に保存され、リロードしても残ります。ヘッダーの「データを初期化」で消せます。
- AI（時間割・クイズ・暗記カード・AI先生）は、模擬的な応答を返します。内容は固定のサンプルです。
- 画面の動作確認やデモ用です。実際のAIの品質や、Supabase の RLS・Storage の挙動は再現されません。
- 確認が終わったら `VITE_MOCK_MODE=false` に戻し、Supabase / Groq の設定を行ってください。

## 画面構成（ページ別）

| パス | 機能 |
| --- | --- |
| `/` | 今日の学習（AI時間割の生成・タイムライン・2週間表・AI微調整） |
| `/timer` | 集中タイマー（ポモドーロ）と学習記録 |
| `/tutor` | AI先生に質問（教科・解説レベル選択、ヒント形式） |
| `/quiz` | AIクイズ（4択・即時採点） |
| `/flashcards` | 暗記カード（AI生成・手動追加・裏返し・仕分け） |
| `/assignments` | 課題提出（テキスト・ファイル添付、AI添削なし） |
| `/announcements` | 先生からのお知らせ（カテゴリ・未読・既読） |

## 構成

```text
supabase/
├── schema.sql                 # テーブル・RLS・Storage・サンプルデータ
└── functions/groq/index.ts    # Groq API プロキシ（APIキーをサーバー側に保持）
src/
├── types/          型定義
├── constants/      教科・プリセット・カテゴリ
├── lib/            Supabase クライアント・ユーティリティ・モーション定義
├── services/       aiService.ts（Groq 呼び出し）/ storageMiddleware.ts（localStorage）
├── hooks/          useTimetable / usePomodoro / useStudyStats / useFlashcards / useSchool 等
├── contexts/       タイマー・学習記録のグローバル状態
├── components/
│   ├── ui/         Material 3 風の共通部品（ボタン・カード・チップ等）
│   ├── layout/     AppShell（サイドバー・下部ナビ・ページ遷移アニメ）
│   ├── timetable/  AI時間割生成・タイムライン・週間表
│   ├── tutor/      AI先生チャット
│   ├── study/      4択クイズ・暗記カード
│   ├── timer/      ポモドーロ
│   └── school/     課題提出・お知らせ（AIなし）
├── pages/          機能ごとのページ
├── App.tsx         ルーティング・匿名セッション初期化
└── main.tsx        エントリーポイント
```

## デザイン方針
- 色：白（`#FFFFFF` / `#F8FAFC`）ベース、黒（`#0F172A` / `#1E293B`）をテキスト・見出し、青（`#2563EB` / `#3B82F6`）をアクションとアクティブ状態に限定
- Material Design 3 の考え方（角丸・エレベーション・リップル・標準イージング）を採用
- 動きは Framer Motion で統一。OS の「視覚効果を減らす」設定では自動的に最小化されます

## 注意
- `.env` の `VITE_SUPABASE_ANON_KEY` は公開されても RLS で保護される前提です。`GROQ_API_KEY` は絶対にフロントに入れないでください。
- 匿名ログインのため、ブラウザのデータを消すとデータへアクセスできなくなります。本番運用では通常のログイン（メール・Google など）への移行をおすすめします。
