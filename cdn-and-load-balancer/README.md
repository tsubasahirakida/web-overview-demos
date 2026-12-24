# cdn-and-load-balancer（第16章）

手前で受けるサーバを手元で作ります。依存はありません。macOS、curl 8.7.1、Node.js 26 で確認しています。コマンドはこのフォルダで実行します。

`example.com` は公開ホストです。手で1回だけ打ち、ループで叩かないでください。3000、3001、3002 番を使います。

## 1. 誰が返したか

```bash
curl -sI https://example.com/
```

見る所：`server`、`cf-cache-status`、`age` の行です。

## 2. ロードバランサ

ターミナルを3つ使って起動します。

```bash
node app.ts 3001 app-1
```

```bash
node app.ts 3002 app-2
```

```bash
node lb.ts
```

4つ目のターミナルから打ちます。

```bash
for i in 1 2 3 4; do curl -sS http://localhost:3000/; done
```

見る所：`app-1` と `app-2` が交互に返ります。

`app-2` を Ctrl+C で止めて、すぐに何回か打ちます。

```bash
curl -sS -i http://localhost:3000/
```

見る所：ヘルスチェック（2秒おき）の前は `502` になることがあり、そのあとは `app-1` だけが返ります。両方止めて少し待つと `503` です。

## 3. キャッシュ

`lb.ts` を止め、`app.ts` を2つとも起動した状態で `cache.ts` を起動します。

```bash
node cache.ts
```

```bash
curl -sS -i http://localhost:3000/time
```

見る所：5秒以内に打ち直すと `x-cache: HIT` と `age` が付き、時刻が変わりません。5秒を過ぎると `MISS` に戻ります。
