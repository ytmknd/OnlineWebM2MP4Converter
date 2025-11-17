# WebM to MP4 Converter

ブラウザ上でWebM動画をMP4形式に変換するWebアプリケーションです。

## 特徴

- **完全ブラウザ内処理**: ffmpeg.wasmを使用し、全ての変換処理をブラウザ内で実行
- **プライバシー保護**: ファイルはサーバーにアップロードされません
- **簡単操作**: ドラッグ&ドロップまたはファイル選択で簡単に変換
- **プログレス表示**: 変換の進捗状況をリアルタイムで確認
- **プレビュー機能**: 変換後の動画をその場で確認可能

## 使い方

1. WebMファイルを選択
2. 「変換開始」ボタンをクリック
3. 変換完了後、MP4ファイルをダウンロード

## セットアップ

### 必要な環境
- Node.js (v14以上)
- npm

### インストール手順

```bash
# 依存関係のインストールとffmpeg.wasmファイルのコピー
npm run setup
```

このコマンドで、`node_modules`からffmpeg.wasmの必要なファイルが`lib/`ディレクトリにコピーされます。

### ローカルでのテスト

```bash
# ローカルサーバーの起動
npm run serve
```

ブラウザで `http://localhost:8000` を開いてテストできます。

## GitHub Pagesでの公開方法

### 1. セットアップとリポジトリの作成

```bash
# ffmpeg.wasmファイルの準備
npm run setup

# Gitリポジトリの初期化
git init
git add .
git commit -m "Initial commit: WebM to MP4 converter"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

**重要**: `lib/`ディレクトリは必ずGitにコミットしてください。このディレクトリにはffmpeg.wasmの実行に必要なファイルが含まれています。

### 2. GitHub Pagesの設定

1. GitHubリポジトリページで「Settings」タブを開く
2. 左サイドバーの「Pages」をクリック
3. 「Source」で「Deploy from a branch」を選択
4. 「Branch」で「main」ブランチと「/ (root)」を選択
5. 「Save」をクリック

数分後、`https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/` でアクセス可能になります。

**重要**: `_headers` ファイルも必ずコミットしてください。このファイルはマルチスレッド処理に必要なセキュリティヘッダーを設定します。

## 技術スタック

- **ffmpeg.wasm**: WebAssembly版FFmpeg（v0.12.7）
- **HTML5/CSS3/JavaScript**: フロントエンド実装
- **ES Modules**: モダンJavaScript

## パフォーマンス最適化

このアプリは変換速度を優先した設定になっています：

### 最適化設定
- **ultrafastプリセット**: エンコード速度を最優先
- **fastdecode調整**: デコード処理の最適化
- **適切なCRF値**: 速度と品質のバランス（CRF=28）
- **音声ビットレート最適化**: 96kbpsで高速処理

**注意**: ブラウザ内でのWebAssembly実行のため、ネイティブFFmpegより遅くなります。大きなファイルの変換には時間がかかる場合があります。

## ブラウザ要件

- Chrome 87+
- Firefox 89+
- Safari 15.4+
- Edge 87+

SharedArrayBufferをサポートするモダンブラウザが必要です。

## ライセンス

MIT License

## 注意事項

- 大きなファイルの変換には時間がかかる場合があります
- ブラウザのメモリ制限により、非常に大きなファイルは処理できない場合があります
- 初回使用時にffmpeg.wasmのダウンロード（約30MB）が必要です
