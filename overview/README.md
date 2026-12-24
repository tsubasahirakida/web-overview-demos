# overview（第1章）

1回のリクエストの内訳を `curl -w` で見ます。macOS、curl 8.7.1、Node.js 26 で確認しています。コマンドはこのフォルダで実行します。

`example.com` は手で数回打つだけにしてください。ループで連続して叩かないでください。

## 1. 公開ホストに1回打つ

```bash
curl -s -o /dev/null -w "@curl-format.txt" https://example.com/
```

見る所：各値は開始からの累積（秒）です。差を取ると、名前を引く、接続、暗号化、待ち時間の内訳になります。

## 2. 同じ URL を2つ並べる

```bash
curl -s -o /dev/null -o /dev/null -w "@curl-format.txt" https://example.com/ https://example.com/
```

見る所：2本目は接続を使い回すので、`tcp`、`tls`、`new` が 0 になります。

## 3. 手元のサーバに打つ

ターミナルを1つ使ってサーバを起動します。

```bash
node server.ts
```

別のターミナルで打ちます。ブラウザでも http://localhost:3000/ を開きます。

```bash
curl -s -o /dev/null -w "@curl-format.txt" http://localhost:3000/
```

見る所：`tls` が 0、`dns` と `tcp` もほぼ 0 です。サーバのログには、ブラウザが追加で送るリクエストも出ます。

## 4. 失敗の見え方

`server.ts` を起動したまま、別のターミナルで打ちます。

```bash
curl -sS -o /dev/null https://no-such-host.invalid/
curl -sS -o /dev/null http://localhost:3999/
curl -sS -o /dev/null https://localhost:3000/
curl -sI https://example.com/no-such-page
```

| 打つ先 | 見えるもの |
| --- | --- |
| `https://no-such-host.invalid/` | 名前が引けない |
| `http://localhost:3999/` | 待っているプログラムがない |
| `https://localhost:3000/` | TLS を話さないサーバに `https` で打った失敗 |
| `https://example.com/no-such-page` | 無いパスは 404 |

次に `server.ts` を Ctrl+C で止め、`node broken.ts` を起動してから打ちます。止めないと、3000番が使用中のため `EADDRINUSE` になります。

```bash
curl -sS http://localhost:3000/drop
curl -sI http://localhost:3000/
```

| 打つ先 | 見えるもの |
| --- | --- |
| `/drop` | 何も返さずに切られる |
| `/` | 500 が返る |
