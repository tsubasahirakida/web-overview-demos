# tls（第6章）

TLS のハンドシェイク、証明書、失敗の見え方を見ます。macOS、curl 8.7.1、macOS 標準の openssl（LibreSSL 3.3.6）で確認しています。コマンドはこのフォルダで実行します。

`example.com` と `badssl.com` は公開ホストです。手で1回ずつ打ち、ループで叩かないでください。`badssl.com` は、証明書の扱いを手で試すために公開されているサイトです。

## 1. ハンドシェイクの結果と証明書のつながり

```bash
/usr/bin/openssl s_client -connect example.com:443 -servername example.com -alpn h2,http/1.1 </dev/null
```

見る所：`Certificate chain`（`s:` が持ち主、`i:` が署名した側）、`Protocol`、`ALPN protocol`、`Verify return code`。最後に `poll error` が出ることがありますが、入力を空にしたためです。

## 2. curl -v で TLS の経過を見る

```bash
curl -sv -o /dev/null https://example.com/
```

見る所：`TLS handshake` の行、`ALPN: server accepted`、`subject`、`expire date`、`issuer`。`(304)` は HTTP の 304 ではなく、TLS 1.3 の版番号です。

## 3. ハンドシェイクにかかる時間

第1章の書式ファイルを使います。

```bash
curl -s -o /dev/null -w "@../overview/curl-format.txt" https://example.com/
```

見る所：`tls` から `tcp` を引いた値です。

## 4. 証明書の失敗

```bash
curl -sS -o /dev/null https://expired.badssl.com/
curl -sS -o /dev/null https://wrong.host.badssl.com/
```

見る所：どちらも `curl: (60)` で、理由の文が違います。
