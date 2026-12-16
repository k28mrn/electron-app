import { FolderApi } from "tweakpane";
import { GuiBase } from "./gui-base";
import { DmxManagerProps } from "../../lib/dmx";

/**
 * DMX（USB Pro）設定表示用GUIクラス
 */
export class DmxGui extends GuiBase {
	dmx: DmxManagerProps;

	constructor(folder: FolderApi, dmx: DmxManagerProps) {
		super(folder);
		this.dmx = dmx;
		this.setup();
	}

	/**
	 * セットアップ
	 */
	setup() {
		// フォルダー配下の表示内容をまとめてコピー
		this.folder
			.addButton({ title: "Copy JSON" })
			.on("click", this.#onCopyJsonClick);

		this.folder.addBinding(this.dmx.config, "path", {
			label: "Path",
			readonly: true,
		});
		this.folder.addBinding(this.dmx.status, "state", {
			label: "Status",
			readonly: true,
		});
		this.folder.addBinding(this.dmx.status, "message", {
			label: "Message",
			readonly: true,
			multiline: true,
			rows: 3,
		});
	}

	/**
	 * GUIの表示内容をJSONでクリップボードへコピー
	 */
	#onCopyJsonClick = async () => {
		const json = JSON.stringify(
			{
				path: this.dmx.config.path,
				state: this.dmx.status.state,
				message: this.dmx.status.message,
			},
			null,
			2
		);
		try {
			await navigator.clipboard.writeText(json);
			console.log("[INFO] DMX Config copied.\n", json);
		} catch (error) {
			console.error("[ERROR] クリップボードへのコピーに失敗しました", error);
		}
	};
}
