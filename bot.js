const mineflayer = require("mineflayer");

function startBot() {
    const bot = mineflayer.createBot({
        host: "mc.leftypvp.net",
        port: 25565,
        username: "abhay6660",
        version: "1.21.1",
        hideErrors: false
    });

    let warped = false;
    let fishing = false;

    function log(msg) {
        console.log(`[BOT] ${msg}`);
    }

    bot.on("message", msg => {
        const text = msg.toString();
        console.log(`[CHAT] ${text}`);

        if (text.toLowerCase().includes("login")) {
            bot.chat("/login 86259233");
            log("Sent /login");
        }

        if (!warped && (text.toLowerCase().includes("success") || text.toLowerCase().includes("welcome"))) {
            setTimeout(() => {
                bot.chat("/is warp fishing");
                warped = true;
                log("Warping to fishing island...");
            }, 1500);
        }
    });

    bot.on("spawn", () => {
        log("Spawned!");
        setTimeout(tryStartFishing, 4000);
    });

    function tryStartFishing() {
        if (fishing) return;

        const rod = bot.inventory.items().find(i => i.name.includes("fishing_rod"));
        if (!rod) {
            log("No fishing rod found! Waiting...");
            return setTimeout(tryStartFishing, 2000);
        }

        startFishing(rod);
    }

    async function startFishing(rod) {
        fishing = true;

        try {
            await bot.equip(rod, "hand");
            log("Equipped fishing rod");

            bot.look(0, Math.PI / 4);

            log("Fishing started!");
            fishingLoop();
        } catch (err) {
            log("Equip error: " + err.message);
            fishing = false;
            setTimeout(tryStartFishing, 2000);
        }
    }

    async function fishingLoop() {
        while (fishing) {
            try {
                bot.look(0, Math.PI / 4);
                await bot.fish();
                log("Caught a fish!");

                await new Promise(res => setTimeout(res, 400));
            } catch (err) {
                log("Fishing error: " + err.message);
                await new Promise(res => setTimeout(res, 1500));
            }
        }
    }

    bot.on("end", () => {
        log("Disconnected. Reconnecting in 5 seconds...");
        fishing = false;

        setTimeout(() => startBot(), 5000);
    });
}

startBot();