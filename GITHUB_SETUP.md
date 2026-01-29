# ITパスポート学習アプリ - GitHub公開手順

## 📋 GitHubリポジトリ作成手順

### 1. ローカルでGitリポジトリを初期化

```bash
# プロジェクトフォルダに移動
cd "C:\Users\gfg001481\OneDrive - JFEグループ共通Office365\ドキュメント\ITpass"

# Gitリポジトリを初期化
git init

# すべてのファイルをステージング
git add .

# 初回コミット
git commit -m "Initial commit: ITパスポート学習アプリ v1.0.0"
```

### 2. GitHubでリポジトリを作成

1. ブラウザで https://github.com にアクセス
2. 右上の「+」→「New repository」をクリック
3. リポジトリ情報を入力：
   - Repository name: `it-passport-study-app`
   - Description: `ITパスポート試験対策用の用語学習Webアプリ`
   - Public/Private: **Public** を選択
   - **「Initialize this repository with」はすべてチェックなし**（既にファイルがあるため）
4. 「Create repository」をクリック

### 3. リモートリポジトリを追加してプッシュ

```bash
# リモートリポジトリを追加
git remote add origin https://github.com/zaguma28/it-passport-study-app.git

# デフォルトブランチをmainに設定
git branch -M main

# GitHubにプッシュ
git push -u origin main
```

### 4. GitHub Pagesを有効化

1. GitHubのリポジトリページで「Settings」タブをクリック
2. 左メニューから「Pages」を選択
3. Source セクションで：
   - Branch: `main` を選択
   - Folder: `/ (root)` を選択
4. 「Save」をクリック
5. 数分後、以下のURLでアクセス可能になります：
   ```
   https://zaguma28.github.io/it-passport-study-app/
   ```

## 🔐 認証について

GitHubへのプッシュ時に認証が必要な場合：

### 方法1: Personal Access Token（推奨）

1. GitHub > Settings > Developer settings > Personal access tokens > Tokens (classic)
2. 「Generate new token (classic)」をクリック
3. Note: `IT Passport App`、Expiration: 90 days
4. スコープ: `repo` にチェック
5. 「Generate token」をクリックしてトークンをコピー
6. プッシュ時にパスワードの代わりにトークンを入力

### 方法2: GitHub CLI

```bash
# GitHub CLIをインストール（初回のみ）
winget install --id GitHub.cli

# 認証
gh auth login

# プッシュ
git push -u origin main
```

## 📱 アプリの使い方

### ローカルで確認

```bash
# VS Codeで開く
code .

# Live Serverで起動（VS Code拡張機能）
# または、単純にindex.htmlをブラウザで開く
start index.html
```

### GitHub Pagesで公開後

```
https://zaguma28.github.io/it-passport-study-app/
```

このURLをブックマークしてスマホからもアクセス可能です！

## 🔄 更新方法

用語を追加・修正した場合：

```bash
# 変更をステージング
git add .

# コミット
git commit -m "用語を追加/修正"

# プッシュ
git push
```

GitHub Pagesは自動的に更新されます（数分かかる場合があります）。

## ✅ チェックリスト

- [ ] ローカルでGitリポジトリを初期化
- [ ] GitHubでリポジトリを作成
- [ ] リモートリポジトリを追加
- [ ] 初回プッシュ
- [ ] GitHub Pagesを有効化
- [ ] ブラウザでアプリが正しく動作することを確認
- [ ] スマホからもアクセスできることを確認

## 🎉 完成！

これでITパスポート学習アプリが公開されました！
URLを友人や同僚と共有して、一緒に学習しましょう。
