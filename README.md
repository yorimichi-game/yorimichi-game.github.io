# ゲーム部の部室

よりみち自作ゲーム部がつくったゲームを遊べるページです。 https://yorimichi-game.github.io/

## ゲームを足すとき

`index.html` の `GAMES` に1件足し、`img/` に16:9の画面写真を置きます。`url` と `date`（公開日）があるものは遊べるゲーム、ないものは COMING SOON になります。

## ゲームの置き場所

「デッドライン8600」は、このリポジトリの `deadline8600/` に入っています（ https://yorimichi-game.github.io/deadline8600/ ）。「一生つんどく」は `tsundoku/` に入っています（ https://yorimichi-game.github.io/tsundoku/ ）。「奥義将棋」は `shogi/` に入っています（ https://yorimichi-game.github.io/shogi/ ）。「完熟戦線」は `kanjuku/` に入っています（ https://yorimichi-game.github.io/kanjuku/ ）。「深淵ノ七日間」は `abyss/` に入っています（ https://yorimichi-game.github.io/abyss/ ）。「先生、もう寝てます」は `shugaku/` に入っています（ https://yorimichi-game.github.io/shugaku/ ）。ほかのゲームは、それぞれのリポジトリにあります。

## プレイ動画

YouTubeに動画を公開すると、1時間に1回ほどの自動更新（`.github/workflows/videos.yml`）で `videos.json` に入り、ページに並びます。すぐに反映したいときは、Actions の「YouTubeの動画一覧を更新」で Run workflow を押します。
