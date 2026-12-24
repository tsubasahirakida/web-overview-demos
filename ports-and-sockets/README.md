# ports-and-sockets（第8章）

`node:net` だけで HTTP を返すサーバを動かし、ソケットと待ち受けるアドレスを `lsof` で見ます。macOS、curl 8.7.1、Node.js 26 で確認しています。コマンドはこのフォルダで実行します。

3000番が使用中の場合は、`raw-server.ts` の `PORT` を変え、以下のコマンドの番号も読み替えてください。

仕組みを見るためのサーバで、受け取る大きさや待ち時間の上限は付けていません。本番では `node:http` やフレームワークを使ってください。

## 1. 起動して打つ

```bash
node raw-server.ts
```

別のターミナルで打ちます。

```bash
curl -v http://localhost:3000/
```

見る所：サーバのログに出る生の文字と、`curl -v` の `>` の行が同じ形です。

## 2. 接続ごとにソケットが増える

サーバを起動したまま、2つのターミナルで次を打ち、何も入力せずに置きます。

```bash
nc localhost 3000
```

3つ目のターミナルで打ちます。

```bash
lsof -nP -iTCP:3000
```

見る所：`(LISTEN)` の1行と、接続ごとの `(ESTABLISHED)` の行です。終わったら `nc` を Ctrl+C で止めます。

## 3. EADDRINUSE

サーバを起動したまま、別のターミナルで同じコマンドを打ちます。

```bash
node raw-server.ts
```

待っているプロセスを調べます。

```bash
lsof -nP -iTCP:3000 -sTCP:LISTEN
```

何も出ない場合は、ほかのユーザーのプロセスが使っている可能性があります。止めるときは `kill <PID>` です。自分が起動したプロセスだけを止めてください。

## 4. 待つアドレスを変える

サーバを止めてから、次を打ちます。

```bash
node raw-server.ts 127.0.0.1
```

別のターミナルで打ちます。`192.168.1.23` は例なので、`ipconfig getifaddr en0` で出た自分のアドレスに置き換えます。

```bash
lsof -nP -iTCP:3000 -sTCP:LISTEN
ipconfig getifaddr en0
curl -sS -o /dev/null http://192.168.1.23:3000/
curl -sv -o /dev/null http://localhost:3000/
```

見る所：`NAME` が `127.0.0.1:3000` になり、自分の Wi-Fi のアドレス宛ては断られます。
