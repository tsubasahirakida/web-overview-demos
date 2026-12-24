# concurrency（第9章）

待ち（`setTimeout`）と計算（ループ）で、同時に打ったときの時間の違いを見ます。macOS、curl 8.7.1、Node.js 26 で確認しています。コマンドはこのフォルダで実行します。

3000番が使用中の場合は、`server.ts` の `PORT` を変え、以下のコマンドの番号も読み替えてください。

```bash
node server.ts
```

別のターミナルで打ちます。`--parallel-immediate` がないと、curl が2本目を1本目のあとに送ることがあります。

## 1. 待ちを2つ

```bash
curl -sZ --parallel-immediate -o /dev/null -o /dev/null -w "%{url_effective} %{time_total}\n" http://localhost:3000/wait http://localhost:3000/wait
```

見る所：どちらも約2秒です。

## 2. 計算を2つ

```bash
curl -sZ --parallel-immediate -o /dev/null -o /dev/null -w "%{url_effective} %{time_total}\n" http://localhost:3000/cpu http://localhost:3000/cpu
```

見る所：約2秒と約4秒です。サーバのログの `start` と `end` の順も見ます。

## 3. 計算の最中の軽いリクエスト

```bash
curl -sZ --parallel-immediate -o /dev/null -o /dev/null -w "%{url_effective} %{time_total}\n" http://localhost:3000/cpu http://localhost:3000/fast
curl -sZ --parallel-immediate -o /dev/null -o /dev/null -w "%{url_effective} %{time_total}\n" http://localhost:3000/wait http://localhost:3000/fast
curl -sZ --parallel-immediate -o /dev/null -o /dev/null -w "%{url_effective} tcp=%{time_connect} ttfb=%{time_starttransfer}\n" http://localhost:3000/cpu http://localhost:3000/fast
```

見る所：`/cpu` と一緒に打った `/fast` は約2秒、`/wait` と一緒に打った `/fast` はすぐ返ります。
