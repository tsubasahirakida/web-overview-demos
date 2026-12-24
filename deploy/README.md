# deploy（第17章）

CI で走らせる小さなテストです。依存はありません。Node.js 26 で確認しています。

## 手元で実行する

リポジトリの一番上のフォルダで実行します。

```bash
node --test deploy/
```

見る所：3件が `pass` になります。

## CI

`.github/workflows/ci.yml` が、push と pull request のたびに同じコマンドを GitHub Actions で走らせます。結果はリポジトリの Actions タブで見られます。

失敗を確かめるときは、`deploy/notes.ts` を書き換えて、手元で同じコマンドを実行してください。
