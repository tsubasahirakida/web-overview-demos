# tcp-and-quic（第5章）

ポート番号、接続の成否、HTTP/3 の知らせを見ます。macOS、curl 8.7.1、Node.js 26 で確認しています。コマンドはこのフォルダで実行します。

`example.com` は公開ホストです。手で1回ずつ打ち、ループで叩かないでください。

## 1. クライアントのポート番号

```bash
node ports.ts
```

見る所：クライアントの `localPort` と、サーバから見た `remotePort` が同じ値です。2つの接続は番号が違います。48124 番が使用中の場合は、`ports.ts` の `PORT` を変えてください。

## 接続にかかる時間

第1章の書式ファイルを使います。

```bash
curl -s -o /dev/null -w "@../overview/curl-format.txt" https://example.com/
```

見る所：`tcp` から `dns` を引いた値が、接続の準備の時間です。

## 2. つながる、断られる、返ってこない

`192.0.2.1` は説明用のアドレスで、相手がいません。打つのは1回にしてください。回線によっては、別のエラーになります。

```bash
nc -vz example.com 443
nc -vz localhost 3999
nc -vz -G 3 192.0.2.1 443
```

見る所：順に `succeeded!`、すぐに `Connection refused`、数秒待ってからの時間切れです。

## 3. HTTP/3 の知らせ

```bash
curl -sI https://example.com/
```

見る所：`alt-svc: h3=":443"; ma=86400` の行です。
