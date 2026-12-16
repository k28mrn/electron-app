import p5 from "p5";
import { Gui } from "./gui/app-gui";
import { DMX } from "./lib/dmx";

export const sketch = (p: p5): void => {
	// DMXデータ（data[0] が ch1）
	const data = new Uint8Array(512);
	// 円の角度（度）
	let angle = 0;
	// 円のy座標
	let y = 0;

	/**
	 * Setup
	 */
	p.setup = (): void => {
		p.createCanvas(p.windowWidth, p.windowHeight);
		p.background(255);
		y = p.height / 2;

		// DMX接続（パスは環境に合わせて変更）
		// macOS: /dev/tty.usbserial-EN123456 / Windows: COM3 / Linux: /dev/ttyUSB0
		// 開けなかった場合は、ターミナルに接続できるポートの一覧が表示される
		DMX.connect({ path: "/dev/tty.usbserial-EN394804" });

		// 接続できるポートの一覧を確認（DevToolsのコンソールに表示）
		DMX.list().then((ports) => console.table(ports));

		// DMX切断（全chを0にしてから閉じる）
		// DMX.disconnect();

		// GUIにDMX設定を表示
		Gui.displayDmxConfig(DMX);
	};

	/**
	 * Draw
	 */
	p.draw = (): void => {
		p.background(255);

		// 円を左右に往復させる
		angle += 0.5;
		const x = getCircleX(p.width / 2, angle, p.width / 2);
		p.circle(x, y, 500);

		// 円の位置をパン、マウスの縦位置をチルトにする（チルトは可動域の1/3まで）
		const pan = toDmxValue(255 * (x / p.width));
		const tilt = toDmxValue((255 * (p.mouseY / p.height)) / 3);

		// DMXデータ編集 & 送信
		// ムービングヘッドの例（ch3〜7は灯体のモードに合わせて変更）
		data[0] = pan; // ch1: パン
		data[1] = tilt; // ch2: チルト
		data[2] = 1; // ch3
		data[3] = 1; // ch4
		data[4] = 0; // ch5
		data[5] = 0; // ch6
		data[6] = 0; // ch7
		DMX.send({ data: data });

		// 例: 送信結果を受け取る（SendStatus は import type { SendStatus } from "usbpro-dmx"）
		// DMX.send({
		// 	data: data,
		// 	callback: (status: SendStatus, message?: string) => {
		// 		console.log(status, message);
		// 	},
		// });
	};

	/**
	 * Window Resized
	 */
	p.windowResized = (): void => {
		p.resizeCanvas(p.windowWidth, p.windowHeight);
		y = p.height / 2;
	};

	/**
	 * 角度から円周上のx座標を求める
	 * @param centerX 中心のx座標
	 * @param angle 角度（度）
	 * @param radius 半径
	 */
	function getCircleX(centerX: number, angle: number, radius: number): number {
		return centerX + p.cos(p.radians(angle)) * radius;
	}

	/**
	 * DMXの値（0〜255の整数）に変換する
	 * NOTE: Uint8Array は範囲外の値を 256 で割った余りにするため、先に範囲内へ収める
	 * @param value 変換する値
	 */
	function toDmxValue(value: number): number {
		return Math.round(p.constrain(value, 0, 255));
	}
};
