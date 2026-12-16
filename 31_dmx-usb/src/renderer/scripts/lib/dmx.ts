import { DmxHandleTypes } from "@common/enums";
import { DmxProps, DmxSendResult, DmxStatusProps } from "@common/interfaces";
import type { PortInfo, SendProps } from "usbpro-dmx";

export interface DmxManagerProps {
	config?: DmxProps;
	status?: DmxStatusProps;
	connect: (config?: DmxProps) => void;
	disconnect: () => void;
	list: () => Promise<PortInfo[]>;
	send: (data: SendProps) => void;
}

/**
 * DMX管理クラス（DMX USB Pro）
 */
class DmxManager implements DmxManagerProps {
	// デフォルト設定
	config: DmxProps = {
		path: "",
	};

	// 接続状態（メインプロセスから通知される）
	status: DmxStatusProps = {
		state: "closed",
		message: "",
	};

	constructor() {
		// NOTE: GUIのバインディングが参照し続けられるよう、オブジェクトは差し替えずに中身を更新する
		window.electron.ipcRenderer.on(DmxHandleTypes.status, (_, status: DmxStatusProps) => {
			Object.assign(this.status, status);
		});
	}

	/**
	 * electronへOpen通知 & 設定データ送信
	 */
	connect = (config?: DmxProps) => {
		Object.assign(this.config, config ?? {});
		window.electron.ipcRenderer.invoke(DmxHandleTypes.connect, { ...this.config });
	};

	/**
	 * electronへClose通知（全chを0にしてから閉じる）
	 */
	disconnect = () => {
		window.electron.ipcRenderer.invoke(DmxHandleTypes.disconnect);
	};

	/**
	 * 接続できるシリアルポートの一覧を取得
	 */
	list = (): Promise<PortInfo[]> => {
		return window.electron.ipcRenderer.invoke(DmxHandleTypes.list);
	};

	/**
	 * electronへSend通知 & 送信データ送信
	 * NOTE: コールバック関数はIPCで渡せないため、メインプロセスから返る送信結果で呼び出す
	 * @param data 送信データ（data[0] が ch1）
	 */
	send = ({ callback, ...props }: SendProps) => {
		window.electron.ipcRenderer
			.invoke(DmxHandleTypes.send, props)
			.then((result: DmxSendResult) => callback?.(result.status, result.message));
	};
}

export const DMX = new DmxManager();
