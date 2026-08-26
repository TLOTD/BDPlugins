/**
 * @name CustomCommunityBadge
 * @description Changes the community badge for some servers
 * @author TLOTD & Isla_Nublar
 * @version 0.0.1
 */

module.exports = class CustomCommunityBadge {
    constructor() {
        this.guilds = [
            {
                id: "86004744966914048",
                icon: "https://betterdiscord.app/resources/branding/logo_small.svg",
                title: "BetterDiscord Server",
                description: "The official BetterDiscord server."
            },
            {
                id: "441582165281472513",
                icon: "https://cdn.discordapp.com/emojis/1542180257547812934.webp",
                title: "TLOTD Server",
                description: "Our official community server."
            },
            {
                id: "468045915278802974",
                icon: "https://cdn.discordapp.com/emojis/1542180257547812934.webp",
                title: "TLOTD Server",
                description: "An official subgroup server."
            }
        ];

        this.custom = {
            id: "",
            icon: "",
            title: "Community Server",
            desc: "Our community server"
        };

        this.observer = null;
    }

    start() {
        const data = BdApi.Data.load("CustomCommunityBadge", "settings");

        if (data) {
            this.custom.id = data.id;
            this.custom.icon = data.icon;
            this.custom.title = data.title;
            this.custom.desc = data.desc;
        }

        this.update();

        this.observer = new MutationObserver(() => this.update());
        this.observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    stop() {
        this.observer.disconnect();
        document.querySelectorAll(".custom-community-tooltip").forEach(e => e.remove());
    }

    save() {
        BdApi.Data.save("CustomCommunityBadge", "settings", this.custom);
    }

    getSettingsPanel() {
        const panel = document.createElement("div");
        panel.style.padding = "20px";

        panel.innerHTML = `
            <h2>Custom Guild</h2>
            <p style="color:var(--text-muted)">Add a guild here. Leave ID blank if you don't want one.</p>

            <div>Guild ID</div>
            <input id="cc-id" style="width:100%;padding:8px;margin-bottom:15px">

            <div>Icon URL</div>
            <input id="cc-icon" style="width:100%;padding:8px;margin-bottom:15px">

            <div>Tooltip title</div>
            <input id="cc-title" style="width:100%;padding:8px;margin-bottom:15px">

            <div>Tooltip description</div>
            <input id="cc-desc" style="width:100%;padding:8px;margin-bottom:15px">

            <button id="cc-save">Save</button>
        `;

        panel.querySelector("#cc-id").value = this.custom.id;
        panel.querySelector("#cc-icon").value = this.custom.icon;
        panel.querySelector("#cc-title").value = this.custom.title;
        panel.querySelector("#cc-desc").value = this.custom.desc;

        panel.querySelector("#cc-save").onclick = () => {
            this.custom.id = panel.querySelector("#cc-id").value.trim();
            this.custom.icon = panel.querySelector("#cc-icon").value.trim();
            this.custom.title = panel.querySelector("#cc-title").value.trim();
            this.custom.desc = panel.querySelector("#cc-desc").value.trim();

            this.save();
            this.update();

            BdApi.UI.showToast("Saved.", { type: "success" });
        };

        return panel;
    }

    findGuild(id) {
        for (const guild of this.guilds) {
            if (guild.id == id) return guild;
        }

        if (id == this.custom.id && this.custom.icon) {
            return this.custom;
        }

        return null;
    }

    getGuildId() {
        const el = document.querySelector(
            '[data-list-item-id^="channels___channels-"]'
        );

        if (!el) return null;

        return el.getAttribute("data-list-item-id")
            .replace("channels___channels-", "");
    }

    update() {
        const guild = this.findGuild(this.getGuildId());
        if (!guild) return;

        const header = document.querySelector('nav[aria-label$="(server)"]');

        if (header) {
            const badge = header.querySelector('[aria-label="Community Server"]');
            if (badge) this.change(badge, guild);
        }

        const icon = document.querySelector(
            `img[class*="guildIconImage"][src*="/icons/${guild.id}/"]`
        );

        if (!icon) return;

        const parent = icon.closest('[class*="guildInviteContainer"]');
        if (!parent) return;

        const badge = parent.querySelector('[aria-label="Community Server"]');
        if (badge) this.change(badge, guild);
    }

    change(badge, guild) {
        if (badge.dataset.ccbadge) return;

        badge.dataset.ccbadge = "1";
        badge.setAttribute("aria-label", guild.title);

        const img = document.createElement("img");
        img.src = guild.icon;
        img.width = 18;
        img.height = 18;

        img.style.objectFit = "contain";

        badge.replaceChildren(img);

        let tooltip;

        badge.onmouseenter = () => {
            if (tooltip) return;

            tooltip = document.createElement("div");
            tooltip.className = "custom-community-tooltip";

            tooltip.innerHTML = `
                <div style="font-weight:600">${guild.title}</div>
                <div style="color:#b5bac1">${guild.description || guild.desc}</div>
            `;

            tooltip.style.cssText =
                "position:fixed;" +
                "z-index:999999;" +
                "pointer-events:none;" +
                "padding:8px 12px;" +
                "background:#111214;" +
                "color:white;" +
                "border:1px solid #3b3c42;" +
                "border-radius:5px;" +
                "font-size:13px;" +
                "line-height:18px;" +
                "text-align:center;" +
                "white-space:nowrap;";

            document.body.appendChild(tooltip);

            const r = badge.getBoundingClientRect();

            tooltip.style.left = r.left + r.width / 2 + "px";
            tooltip.style.top = r.bottom + 8 + "px";
            tooltip.style.transform = "translateX(-50%)";
        };

        badge.onmouseleave = () => {
            tooltip?.remove();
            tooltip = null;
        };
    }
};