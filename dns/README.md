# dns（第3章）

`dig` で名前の引かれ方をたどります。macOS の dig 9.10.6 で確認しています。コードはありません。

公開のサーバに聞くので、手で1回ずつ打ってください。ループで連続して叩かないでください。

## 1. フルリゾルバに聞く

```bash
dig @1.1.1.1 example.com A
```

見る所：`ANSWER SECTION` の2列目が、残りの秒数（TTL）です。

## 2. ルートから順にたどる

```bash
dig @a.root-servers.net example.com A +norecurse
dig @a.gtld-servers.net example.com A +norecurse
dig @hera.ns.cloudflare.com example.com A +norecurse
```

見る所：最初の2つは `ANSWER: 0` で、`AUTHORITY SECTION` に次の聞き先が出ます。3つ目で答えが返り、`flags` に `aa` が付きます。権威サーバの名前は変わることがあります。2つ目の出力に出た名前を3つ目に使ってください。

## 3. 自動でたどる

```bash
dig @1.1.1.1 +trace example.com A
```

見る所：`Received` の行で、誰から受け取ったかを追います。

## 4. そのほか

```bash
dig @1.1.1.1 +noall +answer example.com A
dig @1.1.1.1 www.github.com A
curl -s "https://dns.google/resolve?name=cloudflare.com&type=HTTPS"
dig @1.1.1.1 no-such-host.invalid A
curl -sS -o /dev/null https://no-such-host.invalid/
dig @1.1.1.1 no-such-name.example.com A
```

見る所：順に、TTL の残り、CNAME、HTTPS レコード、`NXDOMAIN`、`curl: (6)` です。最後は、存在しない名前でも `NOERROR` で `ANSWER: 0` が返る例です。
