import { DmxHandleTypes } from '@common/enums';
import { DmxProps, DmxSendResult, DmxStatusProps } from '@common/interfaces';
import { ErrorCode, PortInfo, PortState, SendProps, SendStatus, UsbProDMX, UsbProDMXError } from 'usbpro-dmx';
import { BrowserWindow, IpcMainInvokeEvent, ipcMain } from 'electron';

/**
 * DMX USB Pro 制御用ハンドラ
 */
export class UsbProHandler {
	window: BrowserWindow;
	usbProDmx: UsbProDMX = null;
	// 直近のエラーメッセージ（GUI表示用）
	#message = '';

	constructor({ window, }: { window: BrowserWindow, }) {
		this.window = window;
		this.setup();
	}

	/**
	 * セットアップ
	 */
	setup() {
		this.setHandles();
	}

	/**
	 * 破棄
	 * 全chを0にしてからポートを閉じる（USB Proは閉じた後も最後の値を出し続けるため）
	 */
	async dispose(): Promise<void> {
		console.log('[INFO] DMX USB Pro dispose (blackout)');
		await this.usbProDmx?.close({ blackout: true });
	}

	/**
	 * ハンドラ登録
	 */
	setHandles() {
		// ポート一覧
		ipcMain.handle(DmxHandleTypes.list, this.list);
		// オプション設定
		ipcMain.handle(DmxHandleTypes.connect, this.connect);
		// 送信
		ipcMain.handle(DmxHandleTypes.send, this.send);
		// 閉じる
		ipcMain.handle(DmxHandleTypes.disconnect, this.#disconnect);
	}

	/**
	 * シリアルポート一覧取得
	 */
	list = (): Promise<PortInfo[]> => {
		return UsbProDMX.list();
	};

	/**
	 * オプション設定
	 */
	connect = (_: IpcMainInvokeEvent, options: DmxProps) => {
		console.log('[INFO] DMX USB Pro connect', options);
		this.#message = '';

		if (!options?.path) {
			console.warn('[WARN] DMX USB Pro: path が指定されていません。DMX.connect({ path }) で指定してください。');
			this.#logPorts();
		}

		if (this.usbProDmx) {
			// 同じパスで開いている（開こうとしている）場合は開き直さない
			// （画面リロードのたびに出力が途切れるのを防ぐ）
			if (this.usbProDmx.path === options?.path && this.usbProDmx.state !== PortState.closed) {
				this.#notifyStatus();
				return;
			}
			this.usbProDmx.changeOptions({ path: options?.path ?? '' });
		} else {
			// 抜線時は自動で開き直す
			this.usbProDmx = new UsbProDMX({ path: options?.path ?? '', reconnect: true });
			this.#addListeners();
		}
		this.#notifyStatus();
	};

	/**
	 * 送信
	 * コールバック関数はIPCで渡せないため、送信結果を戻り値で返す
	 */
	send = (_: IpcMainInvokeEvent, { universe, data }: SendProps): Promise<DmxSendResult> => {
		if (!this.usbProDmx) {
			return Promise.resolve({ status: SendStatus.error, message: 'DMX USB Pro is not connected.' });
		}
		return new Promise((resolve) => {
			this.usbProDmx.send({
				universe,
				data,
				callback: (status, message) => resolve({ status, message }),
			});
		});
	};

	/**
	 * 閉じる
	 * 全chを0にしてから閉じる
	 */
	#disconnect = async (): Promise<void> => {
		console.log('[INFO] DMX USB Pro disconnect');
		await this.usbProDmx?.close({ blackout: true });
	};

	/**
	 * UsbProDMXのイベント登録
	 */
	#addListeners() {
		const dmx = this.usbProDmx;

		// NOTE: errorリスナーがないとエラー発生時にメインプロセスが落ちるため必ず登録する
		dmx.on('error', (error) => {
			console.error(`[ERROR] DMX USB Pro: ${error.message}`);
			this.#message = error.message;
			// ポートを開けなかった場合は、指定できるポートの一覧を表示する
			if (error instanceof UsbProDMXError && error.code === ErrorCode.openFailed) {
				this.#logPorts();
			}
			this.#notifyStatus();
		});

		dmx.on('open', ({ reconnected }) => {
			console.log(`[INFO] DMX USB Pro open${reconnected ? ' (reconnected)' : ''}: ${dmx.path}`);
			this.#message = '';
			this.#notifyStatus();
		});

		dmx.on('close', ({ disconnected, willReconnect, error }) => {
			console.log(`[INFO] DMX USB Pro close (disconnected: ${disconnected}, willReconnect: ${willReconnect})`);
			if (error) this.#message = error.message;
			this.#notifyStatus();
		});

		dmx.on('reconnecting', ({ attempt, delayMs }) => {
			console.log(`[INFO] DMX USB Pro reconnecting (attempt: ${attempt}, delay: ${delayMs}ms)`);
			this.#notifyStatus();
		});
	}

	/**
	 * 接続状態をレンダラーへ通知
	 */
	#notifyStatus() {
		if (this.window.isDestroyed()) return;
		const status: DmxStatusProps = {
			state: this.usbProDmx?.state ?? PortState.closed,
			message: this.#message,
		};
		this.window.webContents.send(DmxHandleTypes.status, status);
	}

	/**
	 * 接続できるシリアルポートの一覧をコンソールに表示
	 */
	#logPorts() {
		UsbProDMX.list()
			.then((ports) => {
				console.log('[INFO] 接続できるシリアルポート一覧（DMX USB Pro は manufacturer: ENTTEC / vendorId: 0403 など）');
				console.table(ports.map(({ path, manufacturer, serialNumber, vendorId, productId }) => ({ path, manufacturer, serialNumber, vendorId, productId })));
			})
			.catch((error) => console.error('[ERROR] シリアルポート一覧の取得に失敗しました', error));
	}
}
