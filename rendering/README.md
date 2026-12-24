# rendering（第13章）

HTML が画面になるまでに、何が最初の表示を止めるかを見ます。macOS、Node.js 26、Chrome 159 で確認しています。依存はありません。コマンドはこのフォルダで実行します。

## 1. サーバを起動する

```bash
node server.ts
```

3000 番が使用中の場合は、次のように別のポートで起動し、以降の URL の番号も読み替えてください。

```bash
PORT=3100 node server.ts
```

## 2. Chrome で開く

タブを手前に表示したまま、次の URL を1つずつ開きます。別のタブで開いて後ろに置くと、値が大きくずれます。

| URL | ページの中身 |
| --- | --- |
| `http://localhost:3000/` | CSS、script、画像がある普通のページ |
| `http://localhost:3000/blocking-css` | CSS の返事が2秒遅い |
| `http://localhost:3000/blocking-script` | `head` の属性なしの script が2秒遅い |
| `http://localhost:3000/defer-script` | 同じ script に `defer` を付けた |

## 3. ターミナルのログを見る

- 先頭の `ms` は、サーバが HTML のリクエストを受けてからの時間です
- `GET` の行の数が、1ページを開くために飛んだリクエストです
- `計測` の行は、ページ自身が測ってサーバに送った値です。`FCP` は最初に中身が描かれた時刻、`DOMContentLoaded` は HTML を読み終えて `defer` の script を実行し終えた時刻です。どちらもページの移動を始めてからの時間です

値は環境と回によって変わります。見るのは、2秒待たされるかどうかです。
