import type { SendStatus } from "usbpro-dmx";

/**
 * アプリケーション設定
 */
export interface AppStoreProps {
	ip?: string;
	port?: string;
	version?: string;
	storePath?: string;
	browser?: BrowserProps;
	guiDisplay?: boolean;
}

/**
 * ブラウザ設定
 */
export interface BrowserProps {
	port?: string;
	x?: number;
	y?: number;
	width?: number;
	height?: number;
	fullscreen?: boolean;
	frame?: boolean;
	kiosk?: boolean;
	alwaysOnTop?: boolean;
	autoHideMenuBar?: boolean;
}

/**
 * DMX設定
 */
export interface DmxProps {
	/** シリアルポートのパス（例: /dev/tty.usbserial-EN123456, COM3） */
	path?: string;
}

/**
 * DMX接続状態（メインプロセス → レンダラーへ通知）
 */
export interface DmxStatusProps {
	/** ポートの状態（closed / opening / open / closing / reconnecting） */
	state: string;
	/** 直近のエラーなどのメッセージ */
	message: string;
}

/**
 * DMX送信結果（メインプロセス → レンダラーへ返却）
 */
export interface DmxSendResult {
	/** 送信結果（success / noChange / error） */
	status: SendStatus;
	/** エラー時のメッセージ */
	message?: string;
}
