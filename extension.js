import GLib from 'gi://GLib';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';
import { format } from './formatter.js';

export default class ClockOverrideExtension extends Extension {
    enable() {
        this._settings = this.getSettings();
        this._label = null;
        this._signalHandlerID = 0;
        this._lastText = "";

        const sA = Main.panel.statusArea;
        const dateMenu = sA ? sA.dateMenu : null;
        this._label = this._findClockLabel(dateMenu);

        if (!this._label) {
            log("clock-override: Could not find clock label; aborting.");
            return;
        }

        this._signalHandlerID = this._label.connect("notify::text", () => this._overrider());
        this._lastText = this._label.get_text();
        this._overrider();
    }

    disable() {
        if (this._label && this._signalHandlerID) {
            this._label.disconnect(this._signalHandlerID);
            this._signalHandlerID = 0;
            if (this._lastText !== undefined) {
                this._label.set_text(this._lastText);
            }
        }
        this._label = null;
        this._settings = null;
    }

    _overrider() {
        if (!this._label || !this._settings) return;
        const FORMAT = this._settings.get_string("override-string");
        const now = GLib.DateTime.new_now_local();
        const desired = format(FORMAT, now);

        const current = this._label.get_text();
        if (current !== desired) {
            this._lastText = current;
            this._label.set_text(desired);
        }
    }

    _findClockLabel(root) {
        if (!root || typeof root.get_children !== 'function') return null;
        const queue = [root];
        while (queue.length > 0) {
            const node = queue.shift();
            if (!node) continue;
            if (typeof node.get_text === 'function') {
                try { node.set_style("text-align: center;"); } catch (e) {}
                return node;
            }
            const children = (typeof node.get_children === 'function') ? node.get_children() : [];
            for (const ch of children) queue.push(ch);
        }
        return null;
    }
}
