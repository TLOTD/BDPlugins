/**
 * @name CustomCommunityBadge
 * @description Replaces the Community Server badge and tooltip for a server with a custom badge and description.
 * @author TLOTD & Isla_Nublar
 * @authorLink https://isla-nublar.com
 * @invite qrdQReN
 * @source https://github.com/TLOTD/BDPlugins/blob/main/CustomCommunityBadge/CustomCommunityBadge.plugin.js
 * @website https://tlotd.net
 * @version 0.0.1
 */

module.exports = class CustomCommunityBadge {
    constructor() {
        this.guilds = [
            {
                id: "86004744966914048", //betterdiscord
                iconUrl: "https://betterdiscord.app/resources/branding/logo_small.svg",
                tooltipTitle: "BetterDiscord Server",
                tooltipDescription: "The official BetterDiscord server."
            },
            {
                id: "441582165281472513", //tlotd
                iconUrl: "https://cdn.discordapp.com/emojis/1542180257547812934.webp",
                tooltipTitle: "TLOTD Server",
                tooltipDescription: "Our official community server."
            },
            {
                id: "468045915278802974", //dat-kaff
                iconUrl: "https://cdn.discordapp.com/emojis/1542180257547812934.webp",
                tooltipTitle: "TLOTD Server",
                tooltipDescription: "A official subgroup server."
            }
        ];
        this.settings = {
            customGuildId: "",
            customIconUrl: "",
            customTooltipTitle: "Community Server",
            customTooltipDescription: "Our community server"
        };
        this.observer = null;
    }

    start() {
        this.loadSettings();
        this.replaceBadges();
        this.observer = new MutationObserver(() => {
            this.replaceBadges();
        });
        this.observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    stop() {
        this.observer?.disconnect();
        this.observer = null;

        document
            .querySelectorAll(".custom-community-tooltip")
            .forEach(el => el.remove());
    }

    loadSettings() {
        const saved = BdApi.Data.load(
            "CustomCommunityBadge",
            "settings"
        );
        if (saved) {
            this.settings = {
                ...this.settings,
                ...saved
            };
        }
    }

    saveSettings() {
        BdApi.Data.save(
            "CustomCommunityBadge",
            "settings",
            this.settings
        );
    }

    getSettingsPanel() {
        const panel = document.createElement("div");
        panel.style.padding = "20px";
        const title = document.createElement("h2");
        title.textContent = "Custom Guild";
        const description = document.createElement("div");
        description.textContent = "Configure one additional guild. Leave Guild ID empty to disable it.";
        Object.assign(description.style, {
            marginBottom: "20px",
            color: "var(--text-muted)"
        });
        panel.appendChild(title);
        panel.appendChild(description);
        const guildIdLabel = document.createElement("div");
        guildIdLabel.textContent = "Guild ID";
        const guildIdInput = document.createElement("input");
        guildIdInput.type = "text";
        guildIdInput.value = this.settings.customGuildId;
        guildIdInput.placeholder = "123456789012345678";
        Object.assign(guildIdInput.style, {
            width: "100%",
            boxSizing: "border-box",
            marginTop: "6px",
            marginBottom: "16px",
            padding: "8px"
        });
        const iconLabel = document.createElement("div");
        iconLabel.textContent = "Icon URL";
        const iconInput = document.createElement("input");
        iconInput.type = "text";
        iconInput.value = this.settings.customIconUrl;
        iconInput.placeholder = "https://...";
        Object.assign(iconInput.style, {
            width: "100%",
            boxSizing: "border-box",
            marginTop: "6px",
            marginBottom: "16px",
            padding: "8px"
        });
        const tooltipTitleLabel = document.createElement("div");
        tooltipTitleLabel.textContent = "Tooltip title";
        const tooltipTitleInput = document.createElement("input");
        tooltipTitleInput.type = "text";
        tooltipTitleInput.value = this.settings.customTooltipTitle;
        Object.assign(tooltipTitleInput.style, {
            width: "100%",
            boxSizing: "border-box",
            marginTop: "6px",
            marginBottom: "16px",
            padding: "8px"
        });
        const tooltipDescriptionLabel = document.createElement("div");
        tooltipDescriptionLabel.textContent = "Tooltip description";
        const tooltipDescriptionInput = document.createElement("input");
        tooltipDescriptionInput.type = "text";
        tooltipDescriptionInput.value = this.settings.customTooltipDescription;
        Object.assign(tooltipDescriptionInput.style, {
            width: "100%",
            boxSizing: "border-box",
            marginTop: "6px",
            marginBottom: "16px",
            padding: "8px"
        });
        const saveButton = document.createElement("button");
        saveButton.textContent = "Save";
        Object.assign(saveButton.style, {
            padding: "8px 16px",
            cursor: "pointer"
        });
        saveButton.addEventListener("click", () => {
            this.settings.customGuildId = guildIdInput.value.trim();
            this.settings.customIconUrl = iconInput.value.trim();
            this.settings.customTooltipTitle = tooltipTitleInput.value.trim();
            this.settings.customTooltipDescription = tooltipDescriptionInput.value.trim();
            this.saveSettings();
            this.replaceBadges();
            BdApi.UI.showToast(
                "CustomCommunityBadge settings saved.",
                {
                    type: "success"
                }
            );
        });
        panel.appendChild(guildIdLabel);
        panel.appendChild(guildIdInput);
        panel.appendChild(iconLabel);
        panel.appendChild(iconInput);
        panel.appendChild(tooltipTitleLabel);
        panel.appendChild(tooltipTitleInput);
        panel.appendChild(tooltipDescriptionLabel);
        panel.appendChild(tooltipDescriptionInput);
        panel.appendChild(saveButton);
        return panel;
    }

    getGuildConfig(guildId) {
        if (!guildId) {
            return null;
        }
        const hardcodedGuild = this.guilds.find(
            guild => guild.id === guildId
        );
        if (hardcodedGuild) {
            return hardcodedGuild;
        }
        if (
            this.settings.customGuildId &&
            this.settings.customGuildId === guildId
        ) {
            if (!this.settings.customIconUrl) {
                return null;
            }
            return {
                id: this.settings.customGuildId,
                iconUrl: this.settings.customIconUrl,
                tooltipTitle: this.settings.customTooltipTitle,
                tooltipDescription: this.settings.customTooltipDescription
            };
        }
        return null;
    }

    getCurrentGuildId() {
        const channel = document.querySelector(
            '[data-list-item-id^="channels___channels-"]'
        );
        if (!channel) {
            return null;
        }
        const listItemId = channel.getAttribute("data-list-item-id");
        const match = listItemId.match(/^channels___channels-(\d+)$/);
        return match?.[1] ?? null;
    }

    createIcon(config) {
        const img = document.createElement("img");
        img.src = config.iconUrl;
        img.alt = "";
        img.width = 18;
        img.height = 18;
        Object.assign(img.style, {
            width: "18px",
            height: "18px",
            objectFit: "contain",
            display: "block"
        });
        return img;
    }

    replaceBadges() {
        const currentGuildId = this.getCurrentGuildId();
        const config = this.getGuildConfig(currentGuildId);
        if (!config) {
            return;
        }
        this.replaceSidebarBadge(config);
        this.replaceInviteBadge(config);
    }

    replaceSidebarBadge(config) {
        const serverHeader = document.querySelector(
            'nav[aria-label$="(server)"]'
        );
        if (!serverHeader) {
            return;
        }
        const badge = serverHeader.querySelector(
            '[aria-label="Community Server"], [data-custom-community-badge="true"]'
        );
        if (!badge) {
            return;
        }
        if (
            badge.dataset.customCommunityBadge === "true"
        ) {
            return;
        }
        badge.setAttribute(
            "aria-label",
            config.tooltipTitle
        );
        badge.dataset.customCommunityBadge = "true";
        badge.replaceChildren();
        badge.appendChild(
            this.createIcon(config)
        );
        this.addTooltip(badge, config);
    }

    replaceInviteBadge(config) {
        const guildIcon = document.querySelector(
            `img[class*="guildIconImage"][src*="/icons/${config.id}/"]`
        );
        if (!guildIcon) {
            return;
        }
        const invite = guildIcon.closest(
            '[class*="guildInviteContainer"]'
        );
        if (!invite) {
            return;
        }
        const badge = invite.querySelector(
            '[aria-label="Community Server"], [data-custom-community-badge="true"]'
        );
        if (!badge) {
            return;
        }
        if (
            badge.dataset.customCommunityBadge === "true"
        ) {
            return;
        }
        badge.setAttribute(
            "aria-label",
            config.tooltipTitle
        );
        badge.dataset.customCommunityBadge = "true";
        badge.replaceChildren();
        badge.appendChild(
            this.createIcon(config)
        );
        this.addTooltip(badge, config);
    }

    addTooltip(element, config) {
        let tooltip = null;
        const showTooltip = () => {
            if (tooltip) {
                return;
            }
            tooltip = document.createElement("div");
            tooltip.className = "custom-community-tooltip";
            const content = document.createElement("div");
            content.className = "custom-community-tooltip-content";
            const title = document.createElement("div");
            title.textContent = config.tooltipTitle;
            const description = document.createElement("div");
            description.textContent = config.tooltipDescription;
            content.appendChild(title);
            content.appendChild(description);
            const arrow = document.createElement("div");
            arrow.className = "custom-community-tooltip-arrow";
            tooltip.appendChild(content);
            tooltip.appendChild(arrow);

            Object.assign(tooltip.style, {
                position: "fixed",
                zIndex: "999999",
                pointerEvents: "none",
                padding: "8px 12px",
                background: "#111214",
                color: "#ffffff",
                border: "1px solid #3b3c42",
                borderRadius: "5px",
                fontFamily: "var(--font-primary, Whitney, Helvetica Neue, Helvetica, Arial, sans-serif)",
                fontSize: "13px",
                lineHeight: "18px",
                textAlign: "center",
                whiteSpace: "nowrap",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.35)",
                opacity: "0",
                transition: "opacity 0.1s ease"
            });

            Object.assign(content.style, {
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center"
            });

            Object.assign(title.style, {
                fontSize: "13px",
                lineHeight: "18px",
                fontWeight: "600",
                color: "#ffffff"
            });

            Object.assign(description.style, {
                fontSize: "13px",
                lineHeight: "18px",
                fontWeight: "400",
                color: "#b5bac1"
            });

            Object.assign(arrow.style, {
                position: "absolute",
                width: "10px",
                height: "10px",
                left: "50%",
                top: "-6px",
                transform: "translateX(-50%) rotate(45deg)",
                background: "#111214",
                borderLeft: "1px solid #3b3c42",
                borderTop: "1px solid #3b3c42"
            });

            document.body.appendChild(tooltip);
            const rect = element.getBoundingClientRect();
            tooltip.style.left = `${rect.left + rect.width / 2}px`;
            tooltip.style.top = `${rect.bottom + 8}px`;
            tooltip.style.transform = "translateX(-50%)";
            requestAnimationFrame(() => {
                tooltip.style.opacity = "1";
            });
        };

        const hideTooltip = () => {
            if (!tooltip) {
                return;
            }
            tooltip.remove();
            tooltip = null;
        };

        element.addEventListener(
            "mouseenter",
            showTooltip
        );

        element.addEventListener(
            "mouseleave",
            hideTooltip
        );
    }
};