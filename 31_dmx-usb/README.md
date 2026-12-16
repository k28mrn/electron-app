# electron-app (フルパッケージ版)
大阪芸術大学短期大学部
2024年度 アートサイエンスコース
プログラミング演習授業用 Electron開発環境

## プロジェクト設定

### 開発環境

node : 20.11.0

### インストール

```bash
$ npm install
```

### 開発実行

```bash
$ npm run dev
```

### DMX USB Pro の接続

`src/renderer/scripts/sketch.ts` の `DMX.connect({ path })` に、DMX USB Pro のシリアルポートのパスを指定します。

| OS | パスの例 |
|---|---|
| macOS | `/dev/tty.usbserial-EN123456` |
| Windows | `COM3` |
| Linux | `/dev/ttyUSB0` |

- ポートを開けなかった場合は、ターミナルに接続できるポートの一覧が表示されます（DMX USB Pro は `manufacturer: ENTTEC`、`vendorId: 0403` など）。
- `data[0]` が ch1 です。
- アプリ終了時と `DMX.disconnect()` 時は、全 ch を 0 にしてからポートを閉じます。
- ケーブルを抜いた場合は、挿し直すと自動で再接続します。
- 起動時にポートを開けなかった場合は、自動では再試行しません。DMX USB Pro を挿してからアプリを再起動してください（開発中は画面のリロードでも再接続します）。

### アプリビルド

```bash
# For windows
$ npm run build:win

# For macOS
$ npm run build:mac

# For Linux
$ npm run build:linux
```
---

### 使用パッケージ
[p5.js](https://p5js.org/)
描画ライブラリ

[electron-store](https://github.com/sindresorhus/electron-store)
アプリの設定情報等をローカル上に保存

[Tweakpane](https://cocopon.github.io/tweakpane/)
アプリを設定するためのGUI

[usbpro-dmx](https://www.npmjs.com/package/usbpro-dmx)
ENTTEC DMX USB Pro 制御ライブラリ

[serialport](https://www.npmjs.com/package/serialport)
シリアル接続制御ライブラリ（usbpro-dmx が使用）
