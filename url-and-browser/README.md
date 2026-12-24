# url-and-browser（第2章）

URL の分解と、通信の前にブラウザがすることを確かめます。macOS、curl 8.7.1、Node.js 26 で確認しています。コマンドはこのフォルダで実行します。

`github.com` は手で数回打つだけにしてください。ループで連続して叩かないでください。

## 1. URL を分解する

```bash
node parse-url.ts
```

見る所：2つ目の URL は `:443` を書いていますが、`port` が空になり、`origin` からも消えます。

## 2. HTTPS への案内と HSTS

```bash
curl -sI http://github.com/
curl -sI https://github.com/
```

見る所：`http` には `301` と `Location` が返ります。`https` の返事に `strict-transport-security` があります。curl は HSTS を覚えないので、何度打っても `http` は `301` です。

## 3. フラグメントが届かないことを見る

ターミナルを1つ使ってサーバを起動します。

```bash
node server.ts
```

ブラウザで http://localhost:3000/notes/1?sort=new#top を開きます。別のターミナルからは次を打ちます。

```bash
curl -sv -o /dev/null "http://localhost:3000/notes/1?sort=new#top"
```

見る所：サーバのログと curl の `>` の行に、`#top` がありません。
