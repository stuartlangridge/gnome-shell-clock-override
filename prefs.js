import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk?version=4.0';
import { ExtensionPreferences } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class ClockOverridePreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const _ = this.gettext.bind(this);
        const settings = this.getSettings();

        const page = new Adw.PreferencesPage();
        const group = new Adw.PreferencesGroup();
        page.add(group);

        const row = new Adw.ActionRow({
            title: _("Text to display instead of the clock")
        });

        const entry = new Gtk.Entry({ text: settings.get_string('override-string') });
        entry.connect('changed', w => {
            const value = w.get_text();
            const current = settings.get_string('override-string');
            if (current !== value) {
                settings.set_string('override-string', value);
                const setClockSeconds = value.indexOf('%S') !== -1 ||
                    value.indexOf('%-S') !== -1 ||
                    value.indexOf('%r') !== -1 ||
                    value.indexOf('%T') !== -1 ||
                    value.indexOf('%;@') !== -1;
                Gio.Settings.new('org.gnome.desktop.interface').set_boolean('clock-show-seconds', setClockSeconds);
            }
        });

        settings.connect('changed::override-string', () => {
            const sval = settings.get_string('override-string');
            if (entry.get_text() !== sval)
                entry.set_text(sval);
        });

        row.add_suffix(entry);
        row.set_activatable_widget(entry);
        group.add(row);

        const examples = [
            [_("The time in 24-hour notation (14:50)"), "%H:%M"],
            [_("The time in 12-hour notation with seconds (2:50:10 pm)"), "%r"],
            [_("A bell"), "🔔"],
            [_("An emoji clock face"), "%;cf"],
            [_("Slow time (quarters as fractions)"), "%H %;vf"],
            [_("ISO date and time (2014-01-30T14:50:10)"), "%FT%T"],
            [_("Local and Internet time"), "%H:%M @%;@."],
            [_("Something sillier"), _("It is %M minutes past hour %H")]
        ];

        const examplesGroup = new Adw.PreferencesGroup({ title: _("Some examples:") });
        for (const [label, value] of examples) {
            const r = new Adw.ActionRow({ title: label, subtitle: value });
            r.connect('activated', () => {
                entry.set_text(value);
                settings.set_string('override-string', value);
            });
            examplesGroup.add(r);
        }
        page.add(examplesGroup);

        const docs = new Adw.ActionRow({
            title: _("What do all these %x codes mean?"),
            subtitle: 'https://docs.gtk.org/glib/method.DateTime.format.html'
        });
        const docsGroup = new Adw.PreferencesGroup();
        docsGroup.add(docs);
        page.add(docsGroup);

        window.add(page);
    }
}
