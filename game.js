import * as THREE from "three";

// ============================================================
// STORM ROYALE — AUTOMATIC SKIN LIBRARY
// Автоматическая загрузка скинов с GitHub Pages
// ============================================================

const SKIN_LIBRARY_VERSION = "1.0";

const SKIN_LIBRARY_FILES = [
    {
        id: 0,
        file: "skins1.png",
        columns: 11,
        rows: 12,
        count: 132
    },
    {
        id: 1,
        file: "skins2.png",
        columns: 19,
        rows: 19,
        count: 355
    }
];

async function installGitHubSkinLibrary() {

    console.log(
        "%cSTORM ROYALE | Загрузка скинов...",
        "color:#00eaff;font-size:16px;font-weight:bold;"
    );

    const libraryKey =
        "STORM_GITHUB_SKIN_LIBRARY_VERSION";

    function openSkinLibraryDatabase() {

        return new Promise((resolve, reject) => {

            const request = indexedDB.open(
                "STORM_IMAGE_LIBRARY",
                1
            );

            request.onupgradeneeded = () => {

                const db = request.result;

                if (!db.objectStoreNames.contains("images")) {
                    db.createObjectStore("images");
                }

            };

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };

            request.onblocked = () => {
                reject(
                    new Error(
                        "Хранилище скинов заблокировано"
                    )
                );
            };

        });

    }

    function readStoredSkin(db, id) {

        return new Promise((resolve, reject) => {

            const transaction = db.transaction(
                "images",
                "readonly"
            );

            const store = transaction.objectStore(
                "images"
            );

            const request = store.get(id);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };

        });

    }

    function saveSkinSheets(db, sheets) {

        return new Promise((resolve, reject) => {

            const transaction = db.transaction(
                "images",
                "readwrite"
            );

            const store = transaction.objectStore(
                "images"
            );

            for (const sheet of sheets) {

                store.put(
                    sheet.blob,
                    sheet.id
                );

            }

            transaction.oncomplete = () => {
                resolve();
            };

            transaction.onerror = () => {
                reject(transaction.error);
            };

            transaction.onabort = () => {
                reject(
                    transaction.error ||
                    new Error(
                        "Сохранение скинов отменено"
                    )
                );
            };

        });

    }

    function validateSkinImage(blob) {

        return new Promise((resolve, reject) => {

            const image = new Image();

            const url = URL.createObjectURL(blob);

            image.onload = () => {

                URL.revokeObjectURL(url);

                resolve({
                    width: image.naturalWidth,
                    height: image.naturalHeight
                });

            };

            image.onerror = () => {

                URL.revokeObjectURL(url);

                reject(
                    new Error(
                        "Файл не является изображением"
                    )
                );

            };

            image.src = url;

        });

    }

    async function downloadSkinSheet(sheet) {

        const url = new URL(
            sheet.file,
            import.meta.url
        );

        url.searchParams.set(
            "v",
            SKIN_LIBRARY_VERSION
        );

        console.log(
            "Загрузка фотографии:",
            sheet.file
        );

        const response = await fetch(url.href);

        if (!response.ok) {

            throw new Error(
                "Не удалось загрузить " +
                sheet.file +
                ". HTTP " +
                response.status
            );

        }

        const blob = await response.blob();

        const dimensions =
            await validateSkinImage(blob);

        console.log(
            "%c✓ " +
            sheet.file +
            " загружена: " +
            dimensions.width +
            "x" +
            dimensions.height +
            " | " +
            sheet.count +
            " скинов",
            "color:#43ff91;font-weight:bold;"
        );

        return {
            id: sheet.id,
            blob: blob
        };

    }

    let db;

    try {

        db = await openSkinLibraryDatabase();

        let savedVersion = null;

        try {

            savedVersion = localStorage.getItem(
                libraryKey
            );

        } catch (error) {

            console.warn(
                "Не удалось проверить версию",
                error
            );

        }

        // Проверка сохранённых фотографий

        if (savedVersion === SKIN_LIBRARY_VERSION) {

            const storedSheets = await Promise.all(
                SKIN_LIBRARY_FILES.map(
                    sheet => readStoredSkin(
                        db,
                        sheet.id
                    )
                )
            );

            const allAvailable = storedSheets.every(
                blob =>
                    blob instanceof Blob &&
                    blob.size > 0
            );

            if (allAvailable) {

                console.log(
                    "%c✓ Все 487 скинов уже сохранены!",
                    "color:#43ff91;font-size:15px;"
                );

                return;

            }

        }

        // Одновременная загрузка двух фотографий

        const sheets = await Promise.all(
            SKIN_LIBRARY_FILES.map(
                downloadSkinSheet
            )
        );

        // Сохранение фотографий для следующих запусков

        await saveSkinSheets(
            db,
            sheets
        );

        try {

            localStorage.setItem(
                libraryKey,
                SKIN_LIBRARY_VERSION
            );

        } catch (error) {

            console.warn(
                "Не удалось сохранить версию библиотеки",
                error
            );

        }

        console.log(
            "%c✓ STORM ROYALE | 487 скинов установлено!",
            "color:#00ff99;font-size:17px;font-weight:bold;"
        );

    } finally {

        if (db) {
            db.close();
        }

    }

}

// Загружаем фотографии перед запуском игры

try {

    await installGitHubSkinLibrary();

} catch (error) {

    console.error(
        "STORM ROYALE | Ошибка загрузки скинов:",
        error
    );

    console.warn(
        "Игра продолжит запуск без новых фотографий."
    );

}

// ============================================================
// КОНЕЦ АВТОМАТИЧЕСКОЙ ЗАГРУЗКИ СКИНОВ
// ============================================================

const T = THREE;

const $ = id => document.getElementById(id);

const V = T.Vector3;
const PI = Math.PI;
const TAU = PI * 2;

const rand = (a,b) => a + Math.random() * (b-a);

const pick = a => a[Math.floor(Math.random()*a.length)];

const clamp = (x,a,b) => Math.max(a,Math.min(b,x));

const lerp = (a,b,t) => a+(b-a)*t;

const canvas = $("game");

const vector = (x=0,y=0,z=0) => new V(x,y,z);

function hash(text){
    let n=2166136261;

    for(let i=0;i<text.length;i++){
        n=Math.imul(
            n^text.charCodeAt(i),
            16777619
        );
    }

    return n>>>0;
}

function seeded(seed){
    let s=seed>>>0;

    return ()=>{
        s=(Math.imul(1664525,s)+1013904223)>>>0;
        return s/4294967296;
    };
}

/* =====================================================
   СОХРАНЕНИЕ
===================================================== */

const STORAGE_KEY="STORM_ROYALE_CHAPTER_2";

const account={
    name:"StormPlayer",
    balance:5000,
    equipped:0,
    owned:[0],
    xp:0,
    wins:0,
    matches:0,
    kills:0,
    claimed:[],
    quality:"ultra",
    resolution:"1440",
    sensitivity:5,
    sound:true,
    fps:false
};

try{
    const stored=JSON.parse(
        localStorage.getItem(STORAGE_KEY)
    );

    if(stored)Object.assign(account,stored);
}catch(error){
    console.warn(error);
}

function save(){
    try{
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(account)
        );
    }catch(error){
        console.warn(error);
    }
}

function level(){
    return 1+Math.floor(account.xp/1000);
}

/* =====================================================
   КАТАЛОГ ПЕРСОНАЖЕЙ С ДВУХ ИЗОБРАЖЕНИЙ
===================================================== */

const sheetOne=[
"Claire Redfield|Leon S. Kennedy|Chris Redfield|Lara Croft|Eddie Brock|Carnage|Venom|Black Widow Snow Suit|Doctor Doom|Cable|Domino",
"Deadpool|Black Widow Outfit|The Batman Who Laughs|Deathstroke Zero|Rebirth Harley Quinn|Marsha|Slurp Bandolette|Icebound Midas|The Devourer|Hightwalker|Predator",
"Midas Rex|Cyclo|Midas|Oro|The Visitor|Raptor|Antonia|Nolan Chance|Terminator|Purradise Meowscles|Koi Agent Chigusa",
"Koi Striker Envoy|Keleritas|Shady Zadie|Lennox Rose|Gunnar|Kiara K.O.|Nathan Drake|Myna|Putrid Polarity|The Bitey Volt|Haunted Hunter",
"Jolterror|Boo-Lastoff|Horrorsonic|Wanderlost|Extinguished Firebrand|They're Back-Lash|Doom Dancer|Rick Grimes|Mike Lowrey|Grave Feather|Marigold",
"Xenomorph|Snake Eyes|Reese|Mincemeat|Cloud Striker|Grimoire|Corrupted Insight|Derby Dynamo|Summer Fable|Scuba Jonesy|TNTina",
"Agent Peely|Meowscles|Peely Bone|Hemlock|Teef|Big Mouth|Stoneheart|Ragsy|Chief Hopper|Wilde|Nitehare",
"Sgt. Winter|Rook|Bogstick|Paxton Price|Lumi Jellie|Undying Sorrow|Sinister Glare|Nia|The Order|Nalia|Reina",
"Gurdle Scream Leader|Dizzie|Scrapknight Jules|Megumi|Chigusa|Lovely|Tess|Hedlock|Splatterella|Hugo|Yellowjacket",
"Redux|Zina|Terra|Jade Racer|Zadie|Metal Mouth|Jellie|Flatfoot|Arctica|Depth Dealer|Wake Rider",
"Wavebreaker|Burial Threat|Sinister Striker|Midfield Monstrosity|Soulless Sweeper|Crypt Crosser|Fatal Finisher|Wrangler|Rustler|Turk vs Riptide|Brite Blaster",
"Bravo Leader|Demogorgon|Biz|Doublecross|Bandolette|Chaos Explorer|Swamp Knight|Fox Fire|Wild Gunner|Envoy|Clash"
];

const sheetTwo=[
"Raptor|Red Knight|Black Knight|Crackshot|Cuddle Team Leader|Love Ranger|Wukong|The Reaper|Dark Voyager|Havoc|Rex|Warpaint|Rose Team Leader|Power Chord|Battle Hound|Raven|Dark Vanguard|Tricera Ops|Leviathan",
"Carbide|Omega|Valor|Moisty Merman|Flytrap|The Visitor|Omen|Sky Stalker|Fate|Criterion|Oblivion|Vertex|Drift|Magnus|Ragnarok|Chomp Sr.|Eon|P.A.N.D.A Team Leader|Ravage",
"Musha|Hime|Enforcer|Wild Card|Valkyrie|Dire|Calamity|Spider Knight|Arachne|Deadfire|Shogun|Frostbite|A.I.M.|Lynx|Zenith|Ice King|Frozen Raven|Frozen Red Knight|Frozen Love Ranger",
"Glimmer|Ark|DJ Bop|Krampus|The Ice Queen|The Prisoner|Fallen Love Ranger|Hybrid|Blackheart|Luxe|Ghoul Trooper|Skull Trooper|Funk Ops|Sparkle Specialist|Shadow Ops|Ginger Gunner|Merry Marauder|Alpine Ace|Alpine Ace USA",
"Alpine Ace CAN|Alpine Ace GBR|Alpine Ace FRA|Alpine Ace GER|Alpine Ace KOR|Alpine Ace CHN|Alpine Ace FIN|Mogul Master|Mogul Master USA|Mogul Master CAN|Mogul Master GBR|Mogul Master FRA|Mogul Master GER|Mogul Master CHN|Mogul Master KOR|Mogul Master FIN|Mission Specialist|Moonwalker|Rust Lord",
"Rogue Agent|Burnout|Highland Warrior|Rabbit Raider|Bunny Brawler|Tomatohead|Steelsight|Brite Gunner|Royale Bomber|Trailblazer|Squad Leader|Zoey|Teknique|Abstrakt|Battlehawk|Toxic Trooper|Hazard Agent|Venturion|Bandolier",
"Ventura|Scoundrel|Rapscallion|Blue Striker|Wingman|Sleuth|Gumshoe|Fireworks Team Leader|Noir|Redline|Huntress|Sun Strider|Sledgehammer|Rook|Galaxy|Sun Tan Specialist|Maverick|Shade|Reef Ranger",
"Wreck Raider|Archetype|Double Helix|Beef Boss|Mullet Marauder|Whiteout|Aerobic Assassin|Overtaker|Far Out Man|Dreamflower|The Ace|Cloaked Star|Stage Slayer|Synth Star|End Zone|Gridiron|Spike|Blitz|Rush",
"Interceptor|Field Surgeon|Triage Trooper|Hacivat|Peekaboo|Nite Nite|Ludwig|Heidi|Dusk|Sanctum|Fable|Nightshade|DJ Yonder|Giddy-Up|Hay Man|Straw Ops|Juke|Strong Guard|Scourge",
"Plague|Hollowhead|Jack Gourdon|Onesie|Guan Yu|Rosa|Dante|Summit Striker|Spooky Team Leader|Growler|Flapjackie|Yee-Haw!|Castor|Elmira|Taro|Nara|Tender Defender|Mothmando|Trog",
"Sgt. Winter|Slushy Soldier|Powder|Snowfoot|Snowstrike|Crackabella|Sugarplum|Paradox|Lace|IKONIK|Cloaked Shadow|Malcore|Deep Sea Dominator|Deep Sea Destroyer|Jaeger|Fyra|Cobalt|Snowstrike II|Marshmello",
"Revolt|Rebel|Honor Guard|Lil Whip|Sidewinder|Peely|Master Key|Ember|Kenji|Kuno|Lucky Rider|Aerial Assault Trooper|Recon Scout|Infiltrator|Special Forces|Brawler|Recon Expert|Munitions Expert|Recon Specialist",
"First Strike Specialist|Desperado|Survival Specialist|Renegade Raider|Blue Squire|Royale Knight|Absolute Zero|Arctic Assassin|Circuit Breaker|Brite Bomber|Red-Nosed Raider|Codename E.L.F.|Blue Team Leader|Sash Sergeant|Snorkel Ops|Dazzle|Hyperion|Radiant Striker|Brilliant Striker",
"Midnight Ops|Cipher|Diecast|Chromium|Jumpshot|Triple Threat|Super Striker|Midfield Maestro|Aerial Threat|Stalwart Sweeper|Dynamic Dribbler|Poised Playmaker|Finesse Finisher|Clinical Crosser|Masked Fury|Dynamo|Moniker|Fortune|Sushi Master",
"Backbone|Chopper|Maximilian|Airheart|Dark Bomber|Skull Ranger|Reflex|Instinct|Ruckus|Mayhem|Riot|Maki Master|Longshot|Insight|Waypoint|Cloudbreaker|Wingtip|Prodigy|Maven",
"Grimbles|Disco Diva|Fishstick|Tech Ops|Bendie|Twistie|Volley Girl|Sparkplug|Firewalker|Skully|Heartbreaker|Bandolier Blue|Hypernova|Mezmer|Sunbird|Carbon Commando|Axiom|Psion|Marino",
"Laguna|Tracker|Ranger|Scout|Trooper|Renegade|Pathfinder|Assault Trooper|Commando|Devastator|Dominator|Yuletide Ranger|Nog Ops|Jungle Scout|Tactics Officer|Highrise Assault Trooper|Tower Recon Specialist|Crimson Scout|Scarlet Defender",
"Sgt. Green Clover|Whiplash|Nitelite|Liteshow|Star-Spangled Trooper|Star-Spangled Ranger|Grill Sergeant|Armadillo|Scorpion|Whistle Warrior|Striped Soldier|Garrison|Bullseye|Brainiac|Bunnymoon|Patch Patroller|Red-Nosed Ranger|Tinseltoes|Verge",
"Cabbie|Munitions Major|Hayseed|Sunflower|Recruit 01|Recruit 02|Recruit 03|Recruit 04|Recruit 05|Recruit 06|Recruit 07|Recruit 08|Recruit 09"
];

const rarityColors={
    Common:"#b0bfd4",
    Rare:"#55baff",
    Epic:"#d782ff",
    Legendary:"#ffc055"
};

const prices={
    Common:500,
    Rare:800,
    Epic:1500,
    Legendary:2000
};

const skins=[];

function createSkin(name,rarity,sheet=-1,row=0,col=0){
    const id=skins.length;

    const seed=hash(name+"_"+sheet+"_"+id);

    const random=seeded(seed);

    let hue=random();

    const n=name.toLowerCase();

    if(/red knight|deadpool|carnage|fire|redline/.test(n)){
        hue=.005;
    }

    if(/ice|snow|frozen|arctic|frost/.test(n)){
        hue=.55;
    }

    if(/gold|midas|oro|peely|yellow/.test(n)){
        hue=.125;
    }

    if(/toxic|green|swamp|flytrap/.test(n)){
        hue=.30;
    }

    if(/pink|cuddle|rose|lovely/.test(n)){
        hue=.925;
    }

    let primary=new T.Color().setHSL(
        hue,.65,.42+random()*.14
    );

    let dark=new T.Color().setHSL(
        hue,.40,.075+random()*.09
    );

    let accent=new T.Color().setHSL(
        (hue+.12+random()*.32)%1,
        .92,.66
    );

    if(/black|shadow|venom|dark|raven|noir/.test(n)){
        primary=new T.Color(0x25283c);
    }

    if(/peely/.test(n)){
        primary=new T.Color(0xffd837);
        accent=new T.Color(0xfff1a1);
    }

    if(/marshmello|snowman|whiteout/.test(n)){
        primary=new T.Color(0xf1f6ff);
        dark=new T.Color(0x141824);
    }

    let type=seed%10;

    if(/knight|king|queen|shogun|wukong|oro/.test(n)){
        type=1;
    }

    if(/raven|hood|cloak|grimoire|doom/.test(n)){
        type=2;
    }

    if(/peely/.test(n))type=3;

    if(/cuddle|panda|meowscles|bunny|rabbit|dire|lynx/.test(n)){
        type=4;
    }

    if(/fishstick|leviathan|jellie/.test(n)){
        type=5;
    }

    if(/agent|soldier|trooper|scout|ranger|recruit/.test(n)){
        type=6;
    }

    if(/marshmello/.test(n))type=7;

    if(/ice|frozen|frost/.test(n))type=8;

    if(/demon|horn|ragnarok|predator/.test(n))type=9;

    skins.push({
        id,name,rarity,sheet,row,col,
        seed,type,
        price:id===0?0:prices[rarity],
        primary:primary.getHex(),
        dark:dark.getHex(),
        accent:accent.getHex()
    });
}

createSkin("Storm Recruit","Common");

sheetOne.forEach((row,r)=>{
    row.split("|").forEach((name,c)=>{
        const rarity=
            r<3?"Legendary":
            r<9?"Epic":"Rare";

        createSkin(name,rarity,0,r,c);
    });
});

sheetTwo.forEach((row,r)=>{
    row.split("|").forEach((name,c)=>{
        const rarity=
            r<3?"Legendary":
            r===3&&c<10?"Legendary":
            r<11?"Epic":
            r===11&&c<11?"Epic":
            r<16?"Rare":"Common";

        createSkin(name,rarity,1,r,c);
    });
});

if(!skins[account.equipped]){
    account.equipped=0;
}

if(!Array.isArray(account.owned)){
    account.owned=[0];
}

if(!account.owned.includes(0)){
    account.owned.push(0);
}

/* =====================================================
   ИМПОРТ ИЗОБРАЖЕНИЙ
===================================================== */

const sheets=[null,null];

let database=null;

function openDatabase(){
    return new Promise((resolve,reject)=>{
        const request=indexedDB.open(
            "STORM_IMAGE_LIBRARY",1
        );

        request.onupgradeneeded=()=>{
            const db=request.result;

            if(!db.objectStoreNames.contains("images")){
                db.createObjectStore("images");
            }
        };

        request.onsuccess=()=>resolve(request.result);

        request.onerror=()=>reject(request.error);
    });
}

function imageFromBlob(blob){
    return new Promise((resolve,reject)=>{
        const url=URL.createObjectURL(blob);
        const img=new Image();

        img.onload=()=>{
            URL.revokeObjectURL(url);
            resolve(img);
        };

        img.onerror=()=>{
            URL.revokeObjectURL(url);
            reject(new Error("Ошибка изображения"));
        };

        img.src=url;
    });
}

async function loadImages(){
    try{
        database=await openDatabase();

        for(let i=0;i<2;i++){
            const file=await new Promise(resolve=>{
                const request=database
                    .transaction("images","readonly")
                    .objectStore("images")
                    .get(i);

                request.onsuccess=()=>resolve(request.result);

                request.onerror=()=>resolve(null);
            });

            if(file){
                sheets[i]=await imageFromBlob(file);
            }
        }

        updateImportStatus();

        if(page==="shop"||page==="locker"){
            renderCards();
        }
    }catch(error){
        console.warn(error);
    }
}

async function importSheet(index,file){
    if(!file)return;

    try{
        sheets[index]=await imageFromBlob(file);

        if(!database){
            database=await openDatabase();
        }

        await new Promise((resolve,reject)=>{
            const tx=database.transaction(
                "images","readwrite"
            );

            tx.objectStore("images").put(file,index);

            tx.oncomplete=resolve;
            tx.onerror=()=>reject(tx.error);
            tx.onabort=()=>reject(tx.error);
        });

        updateImportStatus();

        toast("Изображение импортировано");
    }catch(error){
        updateImportStatus();

        toast(
            sheets[index]?
            "Фото загружено только на текущий сеанс":
            "Не удалось импортировать изображение"
        );
    }
}

function updateImportStatus(){
    $("importStatus").innerHTML=
        "Фото №1: "+(sheets[0]?"✓ Загружено":"Не загружено")+
        "<br>Фото №2: "+(sheets[1]?"✓ Загружено":"Не загружено");
}

$("sheetA").onchange=e=>{
    importSheet(0,e.target.files[0]);
};

$("sheetB").onchange=e=>{
    importSheet(1,e.target.files[0]);
};

function drawPortrait(skin,portrait){
    const ctx=portrait.getContext("2d");

    portrait.width=180;
    portrait.height=180;

    const image=sheets[skin.sheet];

    if(image){
        const columns=skin.sheet===0?11:19;
        const rows=skin.sheet===0?12:19;

        const w=image.naturalWidth/columns;
        const h=image.naturalHeight/rows;

        ctx.drawImage(
            image,
            skin.col*w+1,
            skin.row*h+1,
            w-2,h*.83,
            0,0,180,180
        );

        return;
    }

    const primary="#"+skin.primary
        .toString(16).padStart(6,"0");

    const dark="#"+skin.dark
        .toString(16).padStart(6,"0");

    const accent="#"+skin.accent
        .toString(16).padStart(6,"0");

    const gradient=ctx.createRadialGradient(
        90,60,5,90,90,125
    );

    gradient.addColorStop(0,accent);
    gradient.addColorStop(1,dark);

    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,180,180);

    function polygon(points,color){
        ctx.beginPath();

        points.forEach((p,i)=>{
            if(i===0)ctx.moveTo(p[0],p[1]);
            else ctx.lineTo(p[0],p[1]);
        });

        ctx.closePath();
        ctx.fillStyle=color;
        ctx.fill();
    }

    polygon([
        [10,180],[19,135],[61,111],
        [119,111],[161,135],[170,180]
    ],dark);

    polygon([
        [19,180],[24,139],[64,120],
        [90,138],[115,120],[156,139],[162,180]
    ],primary);

    polygon([
        [43,48],[64,24],[90,17],
        [119,24],[137,48],[137,88],
        [115,114],[90,124],
        [64,114],[43,88]
    ],primary);

    polygon([
        [46,55],[90,66],[134,55],
        [128,91],[109,107],[70,107],
        [52,91]
    ],dark);

    polygon([
        [49,64],[84,71],[84,80],[53,75]
    ],accent);

    polygon([
        [131,64],[96,71],[96,80],[127,75]
    ],accent);

    polygon([
        [74,89],[90,83],[106,89],
        [100,111],[80,111]
    ],primary);

    if([1,4,8,9].includes(skin.type)){
        polygon([
            [47,49],[25,5],[66,30]
        ],primary);

        polygon([
            [133,49],[155,5],[114,30]
        ],primary);
    }

    if(skin.type===2){
        ctx.strokeStyle=dark;
        ctx.lineWidth=13;
        ctx.beginPath();
        ctx.arc(90,67,54,PI,TAU);
        ctx.stroke();
    }

    if(skin.type===3){
        ctx.fillStyle="#ffe437";
        ctx.beginPath();
        ctx.ellipse(90,73,35,66,0,0,TAU);
        ctx.fill();

        ctx.fillStyle="#332a23";

        for(let x of [77,103]){
            ctx.beginPath();
            ctx.arc(x,65,5,0,TAU);
            ctx.fill();
        }
    }

    if(skin.type===7){
        ctx.fillStyle="#ffffff";
        ctx.fillRect(46,24,88,87);
        ctx.fillStyle="#152039";
        ctx.font="bold 36px Arial";
        ctx.fillText("× ×",60,72);
        ctx.fillText("⌣",73,99);
    }

    ctx.fillStyle=accent;

    ctx.fillRect(86,137,8,34);
}

/* =====================================================
   РЕНДЕРЕР
===================================================== */

$("loadingText").textContent="СОЗДАНИЕ WEBGL-РЕНДЕРЕРА...";

const renderer=new T.WebGLRenderer({
    canvas,
    antialias:true,
    powerPreference:"high-performance"
});

renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;

renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;

const camera=new T.PerspectiveCamera(
    60,
    innerWidth/innerHeight,
    .055,
    600
);

let state="lobby";
let page="play";
let mode="br";

let clock=0;

let lobbyScene=new T.Scene();
let world=null;
let lobbyHero=null;
let lobbySun=null;
let gameSun=null;

function resize(){
    const w=innerWidth;
    const h=innerHeight;

    let ratio=devicePixelRatio||1;

    if(account.resolution!=="native"){
        const target=Number(account.resolution);

        ratio=Math.min(
            target/h,
            target*16/9/w
        );
    }

    renderer.setPixelRatio(clamp(ratio,.45,3));
    renderer.setSize(w,h,false);

    camera.aspect=w/h;
    camera.updateProjectionMatrix();

    renderer.shadowMap.enabled=
        account.quality!=="low";

    const shadowSize=
        account.quality==="ultra"?2048:
        account.quality==="high"?1536:1024;

    for(const sun of [lobbySun,gameSun]){
        if(!sun)continue;

        sun.shadow.mapSize.set(
            shadowSize,shadowSize
        );

        if(sun.shadow.map){
            sun.shadow.map.dispose();
            sun.shadow.map=null;
        }
    }
}

addEventListener("resize",resize);

resize();

/* =====================================================
   ПРОЦЕДУРНЫЕ ТЕКСТУРЫ
===================================================== */

const textures={};

function makeTexture(type){
    const c=document.createElement("canvas");

    c.width=512;
    c.height=512;

    const ctx=c.getContext("2d");

    const random=seeded(hash(type));

    const base={
        ground:"#9aba79",
        grass:"#82b85e",
        concrete:"#b5b7bc",
        wood:"#bd8652",
        metal:"#a2b0bd",
        road:"#737b86"
    };

    ctx.fillStyle=base[type];
    ctx.fillRect(0,0,512,512);

    const image=ctx.getImageData(0,0,512,512);

    for(let i=0;i<image.data.length;i+=4){
        const noise=(random()-.5)*
            (type==="wood"?22:35);

        image.data[i]+=noise;
        image.data[i+1]+=noise;
        image.data[i+2]+=noise;
    }

    ctx.putImageData(image,0,0);

    if(type==="grass"||type==="ground"){
        for(let i=0;i<8500;i++){
            const x=random()*512;
            const y=random()*512;

            ctx.strokeStyle=
                random()>.5?
                "#487c383d":
                "#d1f19555";

            ctx.lineWidth=random()*1.4+.3;

            ctx.beginPath();
            ctx.moveTo(x,y);

            ctx.lineTo(
                x+random()*4-2,
                y-random()*7
            );

            ctx.stroke();
        }
    }

    if(type==="wood"){
        for(let i=0;i<8;i++){
            const y=i*64;

            ctx.fillStyle="#684325";
            ctx.fillRect(0,y,512,3);

            ctx.fillStyle="#e8b27b";
            ctx.fillRect(0,y+3,512,2);

            for(let j=0;j<36;j++){
                ctx.strokeStyle=
                    random()>.5?
                    "#59321838":
                    "#ffe2aa36";

                ctx.lineWidth=random()*2+.4;

                ctx.beginPath();

                let py=y+random()*58+4;

                ctx.moveTo(0,py);

                for(let x=0;x<=512;x+=12){
                    ctx.lineTo(
                        x,
                        py+Math.sin(x*.028+j)*2
                    );
                }

                ctx.stroke();
            }

            for(let j=0;j<4;j++){
                ctx.strokeStyle="#5a351f75";
                ctx.beginPath();

                ctx.ellipse(
                    random()*512,
                    y+15+random()*30,
                    8+random()*20,
                    2+random()*5,
                    .05,0,TAU
                );

                ctx.stroke();
            }
        }
    }

    if(type==="concrete"){
        ctx.strokeStyle="#72798288";
        ctx.lineWidth=3;

        for(let i=0;i<=512;i+=128){
            ctx.beginPath();
            ctx.moveTo(i,0);
            ctx.lineTo(i,512);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(0,i);
            ctx.lineTo(512,i);
            ctx.stroke();
        }

        for(let i=0;i<4000;i++){
            ctx.fillStyle="#37404a30";

            ctx.fillRect(
                random()*512,
                random()*512,
                random()*3,
                random()*2
            );
        }
    }

    if(type==="metal"){
        for(let i=0;i<512;i++){
            ctx.fillStyle=
                random()>.5?
                "#ffffff12":"#10213214";

            ctx.fillRect(0,i,512,1);
        }

        for(let x=16;x<512;x+=120){
            for(let y=16;y<512;y+=120){
                ctx.fillStyle="#44505e";

                ctx.beginPath();
                ctx.arc(x,y,4,0,TAU);
                ctx.fill();

                ctx.fillStyle="#e1e7ee";

                ctx.beginPath();
                ctx.arc(x-1,y-1,2,0,TAU);
                ctx.fill();
            }
        }
    }

    const texture=new T.CanvasTexture(c);

    texture.colorSpace=T.SRGBColorSpace;
    texture.wrapS=T.RepeatWrapping;
    texture.wrapT=T.RepeatWrapping;

    texture.anisotropy=Math.min(
        8,
        renderer.capabilities.getMaxAnisotropy()
    );

    if(type==="ground"||type==="grass"){
        texture.repeat.set(40,40);
    }

    return texture;
}

for(const type of [
    "ground","grass","concrete",
    "wood","metal","road"
]){
    textures[type]=makeTexture(type);
}

/* =====================================================
   МАТЕРИАЛЫ И ГЕОМЕТРИЯ
===================================================== */

const materials=new Map();

const geometries=new Map();

function geo(key,create){
    if(!geometries.has(key)){
        geometries.set(key,create());
    }

    return geometries.get(key);
}

function material(color,metal=.08,rough=.67){
    if(color?.isMaterial)return color;

    const key=`${color}_${metal}_${rough}`;

    if(!materials.has(key)){
        materials.set(
            key,
            new T.MeshStandardMaterial({
                color,
                metalness:metal,
                roughness:rough
            })
        );
    }

    return materials.get(key);
}

function luminous(color){
    const key="light"+color;

    if(!materials.has(key)){
        materials.set(
            key,
            new T.MeshBasicMaterial({
                color,
                toneMapped:false
            })
        );
    }

    return materials.get(key);
}

function textured(type,color=0xffffff){
    const key="texture"+type+color;

    if(!materials.has(key)){
        materials.set(
            key,
            new T.MeshStandardMaterial({
                map:textures[type],
                color,
                metalness:type==="metal"?.65:.03,
                roughness:type==="metal"?.29:.88,
                bumpMap:textures[type],
                bumpScale:type==="ground"?.08:.025
            })
        );
    }

    return materials.get(key);
}

function group(parent,x=0,y=0,z=0){
    const g=new T.Group();

    g.position.set(x,y,z);

    if(parent)parent.add(g);

    return g;
}

function mesh(parent,geometry,mat,x=0,y=0,z=0){
    const m=new T.Mesh(
        geometry,
        material(mat)
    );

    m.position.set(x,y,z);

    m.castShadow=true;
    m.receiveShadow=true;

    parent.add(m);

    return m;
}

function box(parent,w,h,d,mat,x=0,y=0,z=0){
    const m=mesh(
        parent,
        geo("box",()=>new T.BoxGeometry(1,1,1)),
        mat,x,y,z
    );

    m.scale.set(w,h,d);

    return m;
}

function sphere(parent,r,mat,x=0,y=0,z=0){
    const m=mesh(
        parent,
        geo(
            "sphere",
            ()=>new T.SphereGeometry(1,18,12)
        ),
        mat,x,y,z
    );

    m.scale.setScalar(r);

    return m;
}

function cylinder(
    parent,top,bottom,height,mat,
    x=0,y=0,z=0,segments=12
){
    const key=`c_${top}_${bottom}_${height}_${segments}`;

    return mesh(
        parent,
        geo(key,()=>new T.CylinderGeometry(
            top,bottom,height,segments
        )),
        mat,x,y,z
    );
}

function ring(parent,r,t,mat,x,y,z){
    const m=mesh(
        parent,
        geo(
            "r"+r+"_"+t,
            ()=>new T.TorusGeometry(r,t,10,64)
        ),
        mat,x,y,z
    );

    m.rotation.x=PI/2;

    return m;
}

function lighting(scene,night=false){
    const hemi=new T.HemisphereLight(
        night?0x95caff:0xc7e6ff,
        night?0x252451:0x789467,
        night?1.75:1.9
    );

    scene.add(hemi);

    const directional=new T.DirectionalLight(
        night?0xc0dcff:0xffefc8,
        night?2.5:2.9
    );

    directional.position.set(22,38,17);
    directional.castShadow=true;

    const size=account.quality==="ultra"?2048:1024;

    directional.shadow.mapSize.set(size,size);

    const radius=night?14:40;

    Object.assign(directional.shadow.camera,{
        left:-radius,
        right:radius,
        bottom:-radius,
        top:radius,
        near:.5,
        far:110
    });

    directional.shadow.bias=-.00025;
    directional.shadow.normalBias=.025;

    scene.add(directional);
    scene.add(directional.target);

    return directional;
}

/* =====================================================
   МОДЕЛИ ПЕРСОНАЖЕЙ
===================================================== */

function character(skinId,lobby=false){
    const skin=skins[skinId]||skins[0];

    const random=seeded(skin.seed);

    const root=group();

    const body=group(root,0,.88,0);

    const armor=material(skin.primary,.43,.34);
    const dark=material(skin.dark,.24,.5);
    const accent=luminous(skin.accent);

    const steel=textured("metal",0xc4cddc);
    const black=material(0x121925,.2,.5);

    const width=.96+random()*.10;

    body.scale.x=width;

    cylinder(body,.246,.20,.49,dark,0,.28,0,10);

    cylinder(body,.275,.225,.29,armor,0,.415,0,8);

    box(body,.44,.18,.29,armor,0,.41,.07);

    box(body,.045,.22,.02,accent,0,.39,.228);

    for(let side of [-1,1]){
        const plate=box(
            body,.195,.165,.09,
            armor,side*.12,.44,.17
        );

        plate.rotation.z=side*.14;

        let light=box(
            body,.14,.019,.02,
            accent,side*.12,.465,.224
        );

        light.rotation.z=side*.17;
    }

    cylinder(body,.22,.22,.10,black,0,.055,0);

    box(body,.11,.085,.045,steel,0,.055,.22);

    box(body,.05,.045,.02,accent,0,.055,.25);

    const backpack=group(body,0,.33,-.218);

    box(backpack,.35,.405,.17,dark);

    box(backpack,.28,.31,.085,armor,0,0,-.10);

    for(let i=0;i<3;i++){
        box(
            backpack,.18,.023,.02,
            accent,0,-.07+i*.065,-.15
        );
    }

    if(skin.seed%2===0){
        for(let side of [-1,1]){
            cylinder(
                backpack,.04,.04,.29,
                steel,side*.16,0,-.07
            );
        }
    }

    cylinder(body,.11,.11,.13,black,0,.60,0);

    const head=group(body,0,.775,0);

    const helmet=sphere(head,.215,armor);

    helmet.scale.set(.213,.232,.21);

    const mask=sphere(head,.18,black,0,.015,.058);

    mask.scale.set(.196,.165,.175);

    box(head,.31,.077,.05,black,0,.02,.206);

    box(head,.283,.034,.023,accent,0,.025,.238);

    box(head,.14,.095,.065,armor,0,-.112,.16);

    for(let side of [-1,1]){
        let ear=cylinder(
            head,.065,.072,.075,
            dark,side*.20,0,0
        );

        ear.rotation.z=PI/2;

        let led=cylinder(
            head,.036,.036,.018,
            accent,side*.24,0,0
        );

        led.rotation.z=PI/2;
    }

    switch(skin.type){
        case 0:{
            for(let side of [-1,1]){
                let antenna=cylinder(
                    head,.008,.017,.2,
                    steel,side*.17,.19,-.05
                );

                antenna.rotation.z=side*.2;
            }

            break;
        }

        case 1:{
            for(let i=0;i<7;i++){
                const spike=cylinder(
                    head,.004,.037,
                    .13+random()*.1,
                    armor,
                    (i-3)*.055,
                    .22,
                    .02,5
                );

                spike.rotation.z=-(i-3)*.12;
            }

            ring(head,.235,.016,accent,0,.16,0);

            for(let side of [-1,1]){
                let wing=box(
                    backpack,.105,.52,.055,
                    armor,side*.24,.17,-.04
                );

                wing.rotation.z=-side*.39;
            }

            break;
        }

        case 2:{
            const hood=sphere(
                head,.246,dark,0,.045,-.044
            );

            hood.scale.set(.247,.281,.224);

            cylinder(
                body,.27,.34,.45,
                dark,0,.25,-.13,9
            );

            break;
        }

        case 3:{
            helmet.visible=false;
            mask.visible=false;

            const banana=sphere(
                head,.28,armor,0,.095,0
            );

            banana.scale.set(.185,.36,.187);

            banana.rotation.z=-.12;

            cylinder(
                head,.047,.071,.14,
                0x5a4223,.04,.47,0,8
            );

            for(let side of [-1,1]){
                sphere(
                    head,.027,black,
                    side*.072,.106,.17
                );
            }

            break;
        }

        case 4:{
            for(let side of [-1,1]){
                let ear=sphere(
                    head,.092,armor,
                    side*.16,.194,-.015
                );

                ear.scale.y=
                    /rabbit|bunny/i.test(skin.name)?
                    1.95:1.05;

                sphere(
                    head,.05,accent,
                    side*.16,.199,.045
                );
            }

            sphere(head,.047,dark,0,-.058,.245);

            break;
        }

        case 5:{
            const bubble=sphere(
                head,.26,
                material(0x62cfee,.28,.12),
                0,.02,-.02
            );

            bubble.scale.z=.80;

            for(let side of [-1,1]){
                sphere(
                    head,.087,0xffffff,
                    side*.095,.047,.18
                );

                sphere(
                    head,.038,black,
                    side*.095,.047,.25
                );
            }

            break;
        }

        case 6:{
            cylinder(
                head,.175,.224,.115,
                dark,0,.16,0,12
            );

            box(
                head,.32,.035,.205,
                armor,0,.12,.173
            );

            for(let side of [-1,1]){
                box(
                    body,.095,.13,.09,
                    dark,side*.16,.12,.155
                );
            }

            break;
        }

        case 7:{
            cylinder(
                head,.222,.222,.42,
                armor,0,.028,0,24
            );

            for(let side of [-1,1]){
                for(let angle of [-.75,.75]){
                    let eye=box(
                        head,.025,.11,.03,
                        black,side*.085,.06,.224
                    );

                    eye.rotation.z=angle;
                }
            }

            for(let i=-4;i<=4;i++){
                sphere(
                    head,.016,black,
                    i*.025,
                    -.11+i*i*.0028,
                    .224
                );
            }

            break;
        }

        case 8:{
            for(let i=0;i<6;i++){
                let shard=cylinder(
                    head,.004,.042,
                    .16+random()*.18,
                    accent,
                    (i-2.5)*.066,
                    .19,-.03,5
                );

                shard.rotation.z=-(i-2.5)*.14;
            }

            break;
        }

        case 9:{
            for(let side of [-1,1]){
                let horn=cylinder(
                    head,.005,.067,.33,
                    armor,side*.18,.21,-.014,7
                );

                horn.rotation.z=-side*.49;
                horn.rotation.x=-.24;
            }

            break;
        }
    }

    const arms=[];
    const elbows=[];
    const legs=[];
    const knees=[];

    for(let side of [-1,1]){
        const shoulder=group(
            body,side*.305,.48,0
        );

        const pad=sphere(
            shoulder,.135,armor
        );

        pad.scale.set(.146,.133,.15);

        cylinder(
            shoulder,.107,.087,.285,
            dark,0,-.17,0,10
        );

        cylinder(
            shoulder,.11,.11,.042,
            accent,0,-.11,0,10
        );

        const elbow=group(shoulder,0,-.32,0);

        sphere(elbow,.087,black);

        cylinder(
            elbow,.103,.078,.24,
            armor,0,-.123,.023,10
        );

        sphere(
            elbow,.089,black,0,-.29,.047
        );

        arms.push(shoulder);
        elbows.push(elbow);

        const leg=group(root,side*.13,.88,0);

        cylinder(
            leg,.122,.103,.4,
            dark,0,-.21,0,10
        );

        box(
            leg,.17,.25,.105,
            armor,0,-.215,.072
        );

        box(
            leg,.116,.025,.112,
            accent,0,-.16,.08
        );

        const knee=group(leg,0,-.422,0);

        sphere(knee,.108,black);

        box(
            knee,.18,.147,.10,
            steel,0,0,.075
        );

        cylinder(
            knee,.108,.085,.31,
            armor,0,-.19,0,9
        );

        box(
            knee,.063,.19,.04,
            accent,0,-.19,.09
        );

        box(
            knee,.195,.15,.31,
            dark,0,-.375,.055
        );

        box(
            knee,.205,.05,.33,
            black,0,-.43,.055
        );

        legs.push(leg);
        knees.push(knee);
    }

    const gun=group(body,.215,.31,.35);

    box(gun,.099,.128,.45,black,0,0,.05);

    box(
        gun,.105,.064,.27,
        steel,0,.045,.065
    );

    box(
        gun,.073,.18,.095,
        dark,0,-.12,.1
    );

    box(
        gun,.07,.15,.07,
        black,0,-.085,-.09
    );

    box(
        gun,.078,.085,.19,
        dark,0,0,-.25
    );

    let barrel=cylinder(
        gun,.026,.029,.30,
        steel,0,.015,.402,12
    );

    barrel.rotation.x=PI/2;

    box(
        gun,.053,.046,.135,
        black,0,.103,.04
    );

    box(
        gun,.014,.035,.23,
        accent,.05,.018,.065
    );

    const muzzle=group(gun,0,.016,.56);

    gun.visible=!lobby;

    root.userData={
        body,head,arms,elbows,
        legs,knees,gun,muzzle,
        run:0,jump:0,aim:0,
        dash:0
    };

    return root;
}

function animateCharacter(
    root,dt,time,
    speed=0,
    jumping=false,
    aiming=false,
    dashing=false,
    dance=false,
    combat=true
){
    const d=root.userData;

    const smoothing=1-Math.exp(-dt*12);

    d.run=lerp(d.run,speed,smoothing);
    d.jump=lerp(d.jump,jumping?1:0,smoothing);
    d.aim=lerp(d.aim,aiming?1:0,smoothing);
    d.dash=lerp(d.dash,dashing?1:0,smoothing);

    const run=d.run;
    const jump=d.jump;

    d.body.position.y=
        .88+
        Math.sin(time*2.6)*.012+
        Math.abs(Math.sin(time*9))*run*.045-
        d.dash*.12;

    d.body.rotation.x=
        run*.075+
        d.dash*.39;

    d.body.rotation.z=
        dance?
        Math.sin(time*6)*.21:
        Math.sin(time*9)*run*.035;

    d.head.rotation.y=
        dance?Math.sin(time*5)*.45:0;

    for(let i=0;i<2;i++){
        const side=i===0?-1:1;

        const phase=time*10+i*PI;

        d.legs[i].rotation.x=
            Math.sin(phase)*run*.62-
            jump*(i===0?.53:.2);

        d.legs[i].rotation.z=side*.05;

        d.knees[i].rotation.x=
            Math.max(0,Math.sin(phase+.85))*
            run*.59+
            jump*.53;

        d.elbows[i].rotation.x=
            combat?-.51:-.25;

        if(dance){
            d.arms[i].rotation.x=
                Math.sin(time*6+i)*.5;

            d.arms[i].rotation.z=
                side*(1.8+Math.sin(time*5+i)*.85);
        }else if(combat){
            d.arms[i].rotation.x=
                -1.07-d.aim*.16+
                Math.sin(phase)*run*.055;

            d.arms[i].rotation.z=
                side*.07;
        }else{
            d.arms[i].rotation.x=
                -.09+Math.sin(time*2+i)*.04;

            d.arms[i].rotation.z=side*.16;
        }
    }

    d.gun.position.y=.31+d.aim*.09;
}

/* =====================================================
   ЛОББИ
===================================================== */

let heroRotation=0;
let heroDance=false;
let podiumLight=null;

function palm(parent,x,z,size){
    const g=group(parent,x,0,z);

    g.scale.setScalar(size);

    for(let i=0;i<11;i++){
        const trunk=cylinder(
            g,.11,.15,.45,
            i%2?0x705044:0x563a31,
            Math.sin(i*.16)*.3,
            .22+i*.41,0,9
        );

        trunk.rotation.z=-.048;
    }

    for(let i=0;i<10;i++){
        const branch=group(g,.30,4.52,0);

        branch.rotation.y=i*TAU/10;

        for(let j=0;j<5;j++){
            const leaf=box(
                branch,.42-j*.055,.07,.63,
                i%2?0x156859:0x26846a,
                0,
                Math.sin(j*.65)*.45-j*.06,
                .25+j*.48
            );

            leaf.rotation.x=j*.23-.52;
        }
    }
}

function createLobby(){
    const scene=lobbyScene;

    scene.background=new T.Color(0x071a39);
    scene.fog=new T.FogExp2(0x123766,.024);

    lobbySun=lighting(scene,true);

    const sky=new T.Mesh(
        new T.SphereGeometry(180,48,32),
        new T.ShaderMaterial({
            side:T.BackSide,
            depthWrite:false,

            vertexShader:`
                varying vec3 vPosition;

                void main(){
                    vPosition=position;

                    gl_Position=
                        projectionMatrix*
                        modelViewMatrix*
                        vec4(position,1.0);
                }
            `,

            fragmentShader:`
                varying vec3 vPosition;

                void main(){
                    float h=normalize(vPosition).y;

                    vec3 low=vec3(.035,.24,.47);
                    vec3 high=vec3(.002,.008,.05);

                    vec3 color=mix(
                        low,
                        high,
                        smoothstep(-.07,.65,h)
                    );

                    gl_FragColor=vec4(color,1.0);
                }
            `
        })
    );

    scene.add(sky);

    let stars=[];

    for(let i=0;i<3500;i++){
        stars.push(
            rand(-125,125),
            rand(2,80),
            rand(-130,-20)
        );
    }

    const starGeometry=new T.BufferGeometry();

    starGeometry.setAttribute(
        "position",
        new T.Float32BufferAttribute(stars,3)
    );

    const starMaterial=new T.PointsMaterial({
        color:0xd3efff,
        size:.14,
        fog:false,
        toneMapped:false
    });

    scene.add(
        new T.Points(starGeometry,starMaterial)
    );

    const moon=sphere(
        scene,3.25,
        luminous(0xd7f1ff),
        14,9,-42
    );

    moon.material.fog=false;
    moon.castShadow=false;

    for(let i=0;i<18;i++){
        const x=rand(-2.3,2.3);
        const y=rand(-2.2,2.2);

        const z=Math.sqrt(
            Math.max(0,3.25*3.25-x*x-y*y)
        );

        const crater=sphere(
            scene,
            rand(.07,.22),
            luminous(0xbadcec),
            14+x,9+y,-42+z-.05
        );

        crater.material.fog=false;
        crater.castShadow=false;
    }

    const floor=box(
        scene,100,.24,95,
        textured("concrete",0x36557e),
        0,-.17,-10
    );

    floor.castShadow=false;

    for(let i=0;i<26;i++){
        const mountain=mesh(
            scene,
            geo(
                "mountain",
                ()=>new T.DodecahedronGeometry(1,0)
            ),
            pick([0x173456,0x203d60,0x1e2f59]),
            rand(-50,50),-1,rand(-40,-23)
        );

        mountain.scale.set(
            rand(3,10),
            rand(4,11),
            rand(3,8)
        );
    }

    const villa=group(scene,-5,0,-15);

    for(let floorIndex=0;floorIndex<2;floorIndex++){
        let y=1.4+floorIndex*2.7;

        box(
            villa,11,2.65,5,
            textured("concrete",0x6b759c),
            0,y,-floorIndex
        );

        box(
            villa,12,.23,6.2,
            0x8b94af,
            0,y+1.35,-floorIndex
        );

        for(let i=0;i<7;i++){
            box(
                villa,1.28,1.75,.09,
                luminous(
                    i%3===0?0xff597a:0xff965c
                ),
                -4.5+i*1.48,
                y+.03,
                2.56-floorIndex
            );

            box(
                villa,.065,1.77,.13,
                0x202b47,
                -4.5+i*1.48,
                y+.03,
                2.64-floorIndex
            );
        }
    }

    for(let i=0;i<6;i++){
        box(
            villa,.15,3,.15,
            0x697592,
            -5+i*2,1.5,4
        );
    }

    box(villa,12,.18,2.6,0x5a6a84,0,2.9,3.6);

    palm(scene,-5.7,-4.4,1.25);
    palm(scene,5.5,-4.3,1.28);
    palm(scene,-10,-9,1.45);
    palm(scene,9,-10,1.55);
    palm(scene,3.4,-12,1.18);

    for(let x of [-2.1,2.1]){
        cylinder(
            scene,.72,.77,.09,
            material(0x354e74,.7,.25),
            x,0,-1.25,48
        );

        ring(
            scene,.7,.018,
            luminous(0x618dc8),
            x,.053,-1.25
        );
    }

    cylinder(
        scene,1.05,1.12,.14,
        textured("metal",0x2d465d),
        0,.01,0,64
    );

    cylinder(
        scene,.986,.986,.036,
        luminous(0x40e3ff),
        0,.091,0,64
    );

    cylinder(
        scene,.87,.87,.025,
        material(0x8bdff0,.28,.22),
        0,.12,0,64
    );

    ring(
        scene,.97,.028,
        luminous(0xc3fbff),
        0,.12,0
    );

    podiumLight=new T.PointLight(
        0x52e9ff,8,5
    );

    podiumLight.position.set(0,.35,1.25);

    scene.add(podiumLight);

    const rim=new T.PointLight(
        0xb24dff,22,8
    );

    rim.position.set(-2.8,2.4,-1.25);

    scene.add(rim);

    const key=new T.PointLight(
        0xffdfba,15,9
    );

    key.position.set(2,3.2,2.7);

    scene.add(key);

    setLobbySkin(account.equipped);
}

function setLobbySkin(id){
    if(lobbyHero){
        lobbyScene.remove(lobbyHero);
    }

    lobbyHero=character(id,true);

    lobbyHero.position.y=.135;

    lobbyScene.add(lobbyHero);
}

function updateLobby(dt){
    const preview=page!=="play";

    const targetShift=preview?
        -camera.aspect*.61:0;

    camera.position.x=lerp(
        camera.position.x,
        targetShift,
        1-Math.exp(-dt*6)
    );

    camera.position.y=1.3;
    camera.position.z=preview?4.15:4.45;

    camera.fov=36;

    camera.lookAt(
        camera.position.x,
        preview?.90:1.06,
        0
    );

    camera.updateProjectionMatrix();

    podiumLight.intensity=
        8+Math.sin(clock*2)*1.5;

    lobbyHero.rotation.y=
        heroRotation+
        Math.sin(clock*.65)*.10+
        (heroDance?Math.sin(clock*3)*.4:0);

    animateCharacter(
        lobbyHero,dt,clock,
        0,false,false,false,
        heroDance,false
    );

    renderer.render(lobbyScene,camera);
}

/* =====================================================
   ЗВУК
===================================================== */

let audio=null;

function initAudio(){
    try{
        if(!audio){
            audio=new(
                window.AudioContext||
                window.webkitAudioContext
            )();
        }

        if(audio.state==="suspended"){
            audio.resume();
        }
    }catch(error){
        console.warn(error);
    }
}

function sound(
    frequency=500,
    duration=.12,
    volume=.05,
    end=200,
    type="triangle"
){
    if(!account.sound||!audio)return;

    const osc=audio.createOscillator();
    const gain=audio.createGain();

    osc.type=type;

    osc.frequency.setValueAtTime(
        frequency,audio.currentTime
    );

    osc.frequency.exponentialRampToValueAtTime(
        Math.max(1,end),
        audio.currentTime+duration
    );

    gain.gain.setValueAtTime(
        volume,audio.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        .0001,audio.currentTime+duration
    );

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start();
    osc.stop(audio.currentTime+duration);
}

function click(){
    initAudio();
    sound(650,.075,.034,1000);
}

/* =====================================================
   ИНТЕРФЕЙС И ЭКОНОМИКА
===================================================== */

let selectedSkin=account.equipped;
let toastTimer;

function toast(text){
    $("toast").textContent=text;
    $("toast").classList.remove("hidden");

    clearTimeout(toastTimer);

    toastTimer=setTimeout(()=>{
        $("toast").classList.add("hidden");
    },2600);
}

function updateAccount(){
    $("balance").textContent=
        account.balance.toLocaleString("ru-RU");

    $("playerName").textContent=account.name;

    $("avatarLetter").textContent=
        account.name.charAt(0).toUpperCase();

    $("accountLevel").textContent=level();

    $("currentSkin").textContent=
        skins[account.equipped].name.toUpperCase();

    $("lobbyXP").style.width=
        account.xp%1000/10+"%";

    $("quality").value=account.quality;
    $("resolution").value=account.resolution;

    $("sensitivity").value=account.sensitivity;

    $("soundButton").textContent=
        account.sound?"ON":"OFF";

    $("fpsButton").textContent=
        account.fps?"ON":"OFF";

    $("fps").classList.toggle(
        "hidden",!account.fps
    );
}

let portraitObserver=null;

function renderCards(){
    const grid=$("skinGrid");

    grid.replaceChildren();

    if(portraitObserver){
        portraitObserver.disconnect();
    }

    const query=$("search").value
        .trim().toLowerCase();

    const rarity=$("rarityFilter").value;

    const filtered=skins.filter(s=>{
        if(
            page==="locker"&&
            !account.owned.includes(s.id)
        )return false;

        if(
            rarity!=="all"&&
            rarity!==s.rarity
        )return false;

        return s.name.toLowerCase().includes(query);
    });

    $("collectionCount").textContent=
        `Показано: ${filtered.length} • В коллекции: ${
            account.owned.length
        } / ${skins.length}`;

    portraitObserver=new IntersectionObserver(entries=>{
        for(const entry of entries){
            if(!entry.isIntersecting)continue;

            const portrait=entry.target;
            const id=Number(portrait.dataset.id);

            drawPortrait(skins[id],portrait);

            portraitObserver.unobserve(portrait);
        }
    },{
        root:$("collectionPage"),
        rootMargin:"300px"
    });

    const fragment=document.createDocumentFragment();

    for(const s of filtered){
        const owned=account.owned.includes(s.id);

        const card=document.createElement("button");

        card.className=
            "skinCard "+s.rarity+
            (s.id===selectedSkin?" selected":"");

        card.dataset.id=s.id;

        const portrait=document.createElement("div");

        portrait.className="skinPortrait";

        const c=document.createElement("canvas");

        c.dataset.id=s.id;

        portrait.appendChild(c);

        card.appendChild(portrait);

        const info=document.createElement("div");

        info.className="skinDetails";

        const small=document.createElement("small");
        small.textContent=s.rarity;

        const strong=document.createElement("strong");
        strong.textContent=s.name.toUpperCase();

        const price=document.createElement("b");

        price.textContent=
            owned?"OWNED":"Ⓥ "+s.price;

        info.append(small,strong,price);

        card.appendChild(info);

        if(owned){
            const tag=document.createElement("div");

            tag.className="ownedTag";

            tag.textContent=
                account.equipped===s.id?
                "EQUIPPED":"✓";

            card.appendChild(tag);
        }

        card.onclick=()=>{
            click();

            selectedSkin=s.id;
            heroDance=false;

            setLobbySkin(s.id);

            grid.querySelectorAll(".skinCard")
                .forEach(el=>{
                    el.classList.toggle(
                        "selected",
                        Number(el.dataset.id)===selectedSkin
                    );
                });

            updatePreview();
        };

        fragment.appendChild(card);

        portraitObserver.observe(c);
    }

    grid.appendChild(fragment);

    updatePreview();
}

function updatePreview(){
    const s=skins[selectedSkin];

    $("previewName").textContent=
        s.name.toUpperCase();

    $("previewRarity").textContent=
        s.rarity.toUpperCase();

    $("previewRarity").style.color=
        rarityColors[s.rarity];

    $("previewDescription").textContent=
        "OUTFIT • STORM COLLECTION";

    const owned=account.owned.includes(s.id);

    $("purchaseButton").textContent=
        account.equipped===s.id?
        "✓ EQUIPPED":
        owned?
        "EQUIP":
        "PURCHASE • Ⓥ "+s.price;
}

$("purchaseButton").onclick=()=>{
    click();

    const s=skins[selectedSkin];

    if(!account.owned.includes(s.id)){
        if(account.balance<s.price){
            toast("Недостаточно V-Bucks");
            return;
        }

        account.balance-=s.price;

        account.owned.push(s.id);

        sound(740,.24,.06,1400);

        toast("Костюм приобретён: "+s.name);
    }

    account.equipped=s.id;

    save();
    updateAccount();
    renderCards();
};

$("search").oninput=renderCards;
$("rarityFilter").onchange=renderCards;

function renderPass(){
    $("passLevel").textContent="LEVEL "+level();

    $("passXP").style.width=
        account.xp%1000/10+"%";

    $("passProgress").textContent=
        (account.xp%1000)+" / 1000 XP";

    const list=$("passRewards");

    list.replaceChildren();

    for(let i=1;i<=30;i++){
        const div=document.createElement("div");

        div.className="reward";

        const reward=i%5===0?500:100;

        const text=document.createElement("span");

        text.textContent=`LVL ${i} • Ⓥ ${reward}`;

        const button=document.createElement("button");

        const claimed=account.claimed.includes(i);

        button.textContent=
            claimed?"CLAIMED":
            level()>=i?"CLAIM":"LOCKED";

        button.disabled=claimed||level()<i;

        if(!button.disabled){
            button.classList.add("available");
        }

        button.onclick=()=>{
            if(
                account.claimed.includes(i)||
                level()<i
            )return;

            account.balance+=reward;

            account.claimed.push(i);

            save();
            updateAccount();
            renderPass();

            toast("Получено "+reward+" V-Bucks");
            click();
        };

        div.append(text,button);

        list.appendChild(div);
    }
}

function renderStatistics(){
    const data=[
        ["LEVEL",level()],
        ["TOTAL XP",account.xp],
        ["MATCHES",account.matches],
        ["VICTORIES",account.wins],
        ["ELIMINATIONS",account.kills],
        ["OWNED OUTFITS",account.owned.length],
        ["V-BUCKS",account.balance],
        [
            "WIN RATE",
            account.matches?
            (account.wins/account.matches*100)
                .toFixed(1)+"%":"0%"
        ]
    ];

    const container=$("statistics");

    container.replaceChildren();

    for(const [name,value] of data){
        const row=document.createElement("div");

        row.className="statistic";

        const title=document.createElement("span");
        const score=document.createElement("strong");

        title.textContent=name;
        score.textContent=value;

        row.append(title,score);

        container.appendChild(row);
    }
}

function openPage(next){
    page=next;
    selectedSkin=account.equipped;
    heroDance=false;

    setLobbySkin(selectedSkin);

    document.querySelectorAll("[data-page]")
        .forEach(button=>{
            button.classList.toggle(
                "active",button.dataset.page===page
            );
        });

    $("playPage").classList.toggle(
        "hidden",page!=="play"
    );

    const collection=
        page==="shop"||page==="locker";

    $("collectionPage").classList.toggle(
        "hidden",!collection
    );

    $("skinPreview").classList.toggle(
        "hidden",!collection
    );

    $("passPage").classList.toggle(
        "hidden",page!=="pass"
    );

    $("careerPage").classList.toggle(
        "hidden",page!=="career"
    );

    $("settingsPage").classList.toggle(
        "hidden",page!=="settings"
    );

    if(collection){
        $("collectionTitle").textContent=
            page==="shop"?"ITEM SHOP":"LOCKER";

        $("collectionDescription").textContent=
            page==="shop"?
            "Костюмы, аксессуары и новые образы.":
            "Выбери приобретённый костюм.";

        $("search").value="";
        $("rarityFilter").value="all";

        $("collectionPage").scrollTop=0;

        renderCards();
    }

    if(page==="pass")renderPass();

    if(page==="career")renderStatistics();
}

document.querySelectorAll("[data-page]")
    .forEach(button=>{
        button.onclick=()=>{
            click();
            openPage(button.dataset.page);
        };
    });

$("profile").onclick=()=>openPage("career");

$("quality").onchange=e=>{
    account.quality=e.target.value;
    save();
    resize();

    toast(
        "Настройки графики изменены. Детализация карты обновится в новом матче."
    );
};

$("resolution").onchange=e=>{
    account.resolution=e.target.value;

    save();
    resize();

    toast(
        "Рендер: "+canvas.width+" × "+canvas.height
    );
};

$("sensitivity").oninput=e=>{
    account.sensitivity=Number(e.target.value);
    save();
};

$("soundButton").onclick=()=>{
    account.sound=!account.sound;

    save();
    updateAccount();
    click();
};

$("fpsButton").onclick=()=>{
    account.fps=!account.fps;

    save();
    updateAccount();
};

$("renameButton").onclick=()=>{
    const n=prompt("Введите никнейм",account.name);

    if(n&&n.trim()){
        account.name=n.trim().slice(0,18);

        save();
        updateAccount();
    }
};

$("emoteButton").onclick=()=>{
    heroDance=!heroDance;
    click();
};

$("fullscreenButton").onclick=()=>{
    if(document.fullscreenElement){
        document.exitFullscreen?.().catch(()=>{});
    }else{
        document.documentElement
            .requestFullscreen?.()
            .catch(()=>{});
    }
};

/* =====================================================
   РЕЖИМЫ
===================================================== */

const modes={
    br:{
        title:"BATTLE ROYALE",
        category:"SOLO • 25 PLAYERS",
        players:25,
        size:90,
        building:true,
        storm:true,
        respawn:false
    },

    zero:{
        title:"ZERO BUILD",
        category:"SOLO • 25 PLAYERS",
        players:25,
        size:90,
        building:false,
        storm:true,
        respawn:false
    },

    team:{
        title:"TEAM RUMBLE",
        category:"10 VS 10 • GOAL 50",
        players:20,
        size:48,
        building:true,
        storm:false,
        respawn:true
    },

    box:{
        title:"BOX FIGHTS",
        category:"1 VS 1 • DUEL",
        players:2,
        size:12,
        building:true,
        storm:false,
        respawn:false
    }
};

function updateMode(){
    $("modeTitle").textContent=modes[mode].title;

    $("modeCategory").textContent=
        modes[mode].category;

    document.querySelectorAll("[data-mode]")
        .forEach(button=>{
            button.classList.toggle(
                "selected",
                button.dataset.mode===mode
            );
        });
}

$("modeButton").onclick=()=>{
    click();

    $("modes").classList.remove("hidden");
};

$("closeModes").onclick=()=>{
    $("modes").classList.add("hidden");
};

document.querySelectorAll("[data-mode]")
    .forEach(button=>{
        button.onclick=()=>{
            mode=button.dataset.mode;

            click();

            updateMode();

            $("modes").classList.add("hidden");
        };
    });

/* =====================================================
   СОСТОЯНИЕ МАТЧА
===================================================== */

let mapSize=90;

let actors=[];
let obstacles=[];
let colliders=[];
let pickups=[];
let particles=[];
let feed=[];

let player=null;

let storm=null;
let stormMesh=null;
let muzzleLight=null;

let matchTime=0;

let scores=[0,0];

let yaw=0;
let pitch=-.14;

let shooting=false;
let aiming=false;

let damageFlash=0;
let hitTimer=0;
let recoil=0;
let messageTime=0;
let mapTimer=0;

let dragging=false;

const keys={};

const weapons=[
    {
        name:"ASSAULT RIFLE",
        damage:22,
        rate:.115,
        magazine:30,
        reload:1.55,
        range:135,
        spread:.011,
        pellets:1
    },

    {
        name:"PUMP SHOTGUN",
        damage:12,
        rate:.76,
        magazine:6,
        reload:2.05,
        range:30,
        spread:.083,
        pellets:8
    }
];

/* =====================================================
   ПРЕПЯТСТВИЯ И КОЛЛИЗИИ
===================================================== */

function obstacle(type,x,z,hp=Infinity){
    const object={
        type,
        x,z,
        hp,
        maxHp:hp,
        model:group(world,x,0,z),
        boxes:[],
        dead:false,
        opened:false
    };

    obstacles.push(object);

    return object;
}

function addCollider(
    owner,x,y,z,w,h,d,
    walkable=false
){
    const box3=new T.Box3(
        vector(x-w/2,y,z-d/2),
        vector(x+w/2,y+h,z+d/2)
    );

    const col={
        owner,
        box:box3,
        walkable
    };

    owner.boxes.push(col);

    colliders.push(col);

    return col;
}

function intersectsXZ(bounds,x,z,r){
    return (
        x+r>bounds.min.x&&
        x-r<bounds.max.x&&
        z+r>bounds.min.z&&
        z-r<bounds.max.z
    );
}

function blocked(x,z,r=.38,y=0){
    if(
        Math.abs(x)>mapSize-r||
        Math.abs(z)>mapSize-r
    )return true;

    for(const col of colliders){
        if(col.owner.dead)continue;

        const b=col.box;

        if(
            intersectsXZ(b,x,z,r)&&
            b.max.y>y+.34&&
            b.min.y<y+1.82
        ){
            return true;
        }
    }

    return false;
}

function groundHeight(x,z,y){
    let floor=0;

    for(const col of colliders){
        if(col.owner.dead)continue;

        const b=col.box;

        if(
            b.max.y<=y+.35&&
            intersectsXZ(b,x,z,.27)
        ){
            floor=Math.max(floor,b.max.y);
        }
    }

    return floor;
}

function freePosition(minDistance=0,team=-1){
    for(let i=0;i<600;i++){
        let x=rand(-mapSize+3,mapSize-3);
        let z=rand(-mapSize+3,mapSize-3);

        if(mode==="team"&&team!==-1){
            x=team===0?
                rand(-mapSize+3,-mapSize*.55):
                rand(mapSize*.55,mapSize-3);
        }

        if(Math.hypot(x,z)<minDistance)continue;

        if(blocked(x,z,.9))continue;

        if(actors.some(a=>
            a.alive&&
            Math.hypot(
                a.pos.x-x,
                a.pos.z-z
            )<2
        ))continue;

        return vector(x,0,z);
    }

    for(let x=-mapSize+2;x<mapSize-2;x+=2){
        for(let z=-mapSize+2;z<mapSize-2;z+=2){
            if(!blocked(x,z,.55)){
                return vector(x,0,z);
            }
        }
    }

    return vector();
}

/* =====================================================
   ОКРУЖЕНИЕ
===================================================== */

function createTree(x,z){
    const o=obstacle("tree",x,z,125);

    const g=o.model;

    addCollider(o,x,0,z,.96,4.5,.96);

    cylinder(
        g,.25,.46,3.9,
        textured("wood",0x99663d),
        0,1.95,0,9
    );

    const colors=[
        0x296c3f,
        0x347f46,
        0x46934b,
        0x62aa51
    ];

    for(let i=0;i<4;i++){
        const crown=mesh(
            g,
            geo(
                "crown",
                ()=>new T.IcosahedronGeometry(1,1)
            ),
            colors[i],
            Math.sin(i*3)*.43,
            3.35+i*.62,
            Math.cos(i*3)*.39
        );

        crown.scale.set(
            2.08-i*.22,
            1.53-i*.085,
            1.84-i*.17
        );

        crown.rotation.y=i*1.7;
    }
}

function createRock(x,z){
    const o=obstacle("rock",x,z,210);

    addCollider(o,x,0,z,2.45,1.7,2.45);

    for(let i=0;i<3;i++){
        const rock=mesh(
            o.model,
            geo(
                "rock",
                ()=>new T.DodecahedronGeometry(1,0)
            ),
            pick([0x85909a,0x9da6ad,0x6e7d88]),
            rand(-.4,.4),
            .51,
            rand(-.4,.4)
        );

        rock.scale.set(
            rand(.73,1.28),
            rand(.7,1.25),
            rand(.73,1.28)
        );

        rock.rotation.y=rand(0,TAU);
    }
}

function createHouse(x,z){
    const o=obstacle("house",x,z);

    const g=o.model;

    const concrete=textured(
        "concrete",
        pick([
            0xf3dfc0,
            0xb5d3e7,
            0xe5b099,
            0xd9dce9
        ])
    );

    const h=4.4;

    box(g,9,h,8,concrete,0,h/2,0);

    addCollider(o,x,0,z,9,h+.2,8);

    box(
        g,9.4,.25,8.4,
        0xe5e9ef,
        0,h,0
    );

    const roof=cylinder(
        g,.08,6.6,2.15,
        pick([0x954735,0x566681,0x864b47]),
        0,h+1.05,0,4
    );

    roof.rotation.y=PI/4;

    box(
        g,.78,2.1,.74,
        0x915944,
        2.1,h+1.05,-1.25
    );

    box(
        g,1.48,2.65,.18,
        0x49372b,
        0,1.325,4.04
    );

    box(
        g,1.21,2.45,.15,
        textured("wood"),
        0,1.225,4.15
    );

    sphere(g,.055,0xffcc59,.4,1.12,4.25);

    for(let side of [-1,1]){
        for(let front of [-1,1]){
            box(
                g,1.82,1.68,.13,
                0xe9f3ff,
                side*2.72,2.15,front*4.04
            );

            box(
                g,1.64,1.49,.14,
                material(0x4d8eb6,.45,.17),
                side*2.72,2.15,front*4.11
            );

            box(
                g,.09,1.5,.16,
                0xd9e7ec,
                side*2.72,2.15,front*4.18
            );

            box(
                g,1.65,.09,.16,
                0xd9e7ec,
                side*2.72,2.15,front*4.18
            );
        }
    }
}

function createCover(x,z){
    const o=obstacle("cover",x,z,300);

    box(
        o.model,3.4,1.45,1.08,
        textured("concrete"),
        0,.725,0
    );

    addCollider(o,x,0,z,3.4,1.45,1.08);

    for(let side of [-1,1]){
        box(
            o.model,.15,1.5,1.12,
            textured("metal",0x8394a5),
            side*1.52,.75,0
        );
    }
}

function createChest(x,z){
    const o=obstacle("chest",x,z,65);

    const g=o.model;

    box(
        g,1.2,.74,.83,
        textured("wood"),
        0,.37,0
    );

    const lid=box(
        g,1.24,.32,.88,
        0xd69837,
        0,.86,0
    );

    o.lid=lid;

    for(let side of [-1,1]){
        box(
            g,.12,1.06,.91,
            textured("metal",0xd5b34f),
            side*.43,.53,0
        );
    }

    box(
        g,.25,.24,.088,
        luminous(0xffe373),
        0,.7,.46
    );

    addCollider(o,x,0,z,1.25,1.05,.92);
}

function createLoot(x,z,type){
    const g=group(world,x,.53,z);

    if(type==="med"){
        box(g,.63,.45,.35,0xf3f4ef);

        box(g,.14,.34,.04,0xe83b47,0,0,.18);
        box(g,.37,.14,.04,0xe83b47,0,0,.18);
    }

    if(type==="shield"){
        cylinder(
            g,.19,.22,.46,
            luminous(0x42caff)
        );

        cylinder(
            g,.15,.15,.1,
            0x37435b,0,.26,0
        );
    }

    if(type==="ammo"){
        for(let i=-1;i<=1;i++){
            cylinder(
                g,.064,.064,.4,
                0xf4c049,i*.16,0,0
            );

            cylinder(
                g,.006,.064,.13,
                0xb47b3d,i*.16,.265,0
            );
        }
    }

    if(type==="wood"){
        for(let i=-1;i<=1;i++){
            const log=cylinder(
                g,.085,.085,.65,
                0xb37a40,0,i*.15,0
            );

            log.rotation.z=PI/2;
        }
    }

    pickups.push({
        x,z,type,
        model:g,
        phase:rand(0,TAU)
    });
}

function openChest(o){
    if(!o||o.dead||o.opened)return;

    o.opened=true;

    o.lid.rotation.x=-.8;
    o.lid.position.y=1.12;
    o.lid.position.z=-.28;

    for(let i=0;i<4;i++){
        const type=pick(
            mode==="zero"?
            ["ammo","med","shield"]:
            ["ammo","med","shield","wood"]
        );

        createLoot(
            o.x+Math.cos(i*PI/2)*1.2,
            o.z+Math.sin(i*PI/2)*1.2,
            type
        );
    }

    burst(vector(o.x,1,o.z),0xffd65a,20);

    sound(600,.25,.075,1300);

    message("CHEST OPENED");
}

function createGround(){
    const size=mapSize*2;

    const floor=box(
        world,size,.2,size,
        textured(
            mode==="box"?"concrete":"ground"
        ),
        0,-.10,0
    );

    floor.castShadow=false;

    if(mode==="box"){
        for(let side of [-1,1]){
            box(
                world,size+.7,8,.55,
                textured("metal",0x48638d),
                0,4,side*mapSize
            );

            box(
                world,.55,8,size+.7,
                textured("metal",0x48638d),
                side*mapSize,4,0
            );

            box(
                world,size,.11,.15,
                luminous(0x4cdfff),
                0,3.5,side*(mapSize-.31)
            );

            box(
                world,.15,.11,size,
                luminous(0x4cdfff),
                side*(mapSize-.31),3.5,0
            );
        }

        const roof=box(
            world,size,.3,size,
            0x34476b,
            0,8.1,0
        );

        roof.castShadow=false;

        const light=new T.PointLight(
            0xc6e9ff,95,32
        );

        light.position.set(0,6,0);

        world.add(light);

        return;
    }

    const water=box(
        world,480,.35,480,
        material(0x298fc3,.28,.22),
        0,-.7,0
    );

    water.castShadow=false;

    for(let p of [-mapSize*.33,mapSize*.33]){
        box(
            world,size,.025,6.6,
            textured("road"),
            0,.013,p
        );

        box(
            world,6.6,.026,size,
            textured("road"),
            p,.014,0
        );

        for(let i=-mapSize+3;i<mapSize;i+=8){
            box(
                world,3,.028,.15,
                0xece0ab,
                i,.035,p
            );

            box(
                world,.15,.028,3,
                0xece0ab,
                p,.035,i
            );
        }
    }

    const grassCount={
        low:2500,
        medium:9000,
        high:17000,
        ultra:32000
    }[account.quality];

    const grass=new T.InstancedMesh(
        geo(
            "grassBlade",
            ()=>new T.ConeGeometry(.049,.265,3)
        ),
        material(0x619748),
        grassCount
    );

    const helper=new T.Object3D();

    let index=0;

    for(let i=0;i<grassCount;i++){
        const x=rand(-mapSize,mapSize);
        const z=rand(-mapSize,mapSize);

        if(
            Math.abs(Math.abs(x)-mapSize*.33)<3.7||
            Math.abs(Math.abs(z)-mapSize*.33)<3.7
        )continue;

        helper.position.set(x,.11,z);

        helper.rotation.set(
            rand(-.4,.4),
            rand(0,PI),
            rand(-.4,.4)
        );

        helper.scale.setScalar(rand(.55,1.52));

        helper.updateMatrix();

        grass.setMatrixAt(index,helper.matrix);

        grass.setColorAt(
            index,
            new T.Color().setHSL(
                rand(.24,.30),
                rand(.38,.62),
                rand(.27,.43)
            )
        );

        index++;
    }

    grass.count=index;

    world.add(grass);

    for(let i=0;i<34;i++){
        const angle=i/34*TAU;
        const r=mapSize+rand(35,80);

        const mountain=cylinder(
            world,.35,rand(10,25),
            rand(14,40),
            0x648da3,
            Math.sin(angle)*r,
            0,
            Math.cos(angle)*r,
            8
        );

        mountain.castShadow=false;
    }

    for(let i=0;i<22;i++){
        const cloud=group(
            world,
            rand(-140,140),
            rand(30,52),
            rand(-140,140)
        );

        for(let j=0;j<4;j++){
            const part=sphere(
                cloud,1,0xf7fbff,
                j*4,rand(-1,1),0
            );

            part.scale.set(
                rand(4,7),
                rand(1.4,3),
                rand(3,6)
            );

            part.castShadow=false;
        }
    }
}

function disposeWorld(){
    if(!world)return;

    world.traverse(obj=>{
        if(obj.isInstancedMesh){
            obj.dispose();
        }
    });

    if(gameSun){
        gameSun.shadow.dispose();
    }

    if(stormMesh){
        stormMesh.material.dispose();
    }

    world.clear();

    world=null;
}

function createWorld(){
    disposeWorld();

    mapSize=modes[mode].size;

    world=new T.Scene();

    world.background=new T.Color(
        mode==="box"?0x29446a:0x81bff1
    );

    world.fog=new T.FogExp2(
        mode==="box"?0x425778:0xa3d3ef,
        mode==="box"?.012:.0085
    );

    gameSun=lighting(world,false);

    obstacles=[];
    actors=[];
    colliders=[];
    pickups=[];
    particles=[];
    feed=[];

    createGround();

    if(mode==="box"){
        createCover(-4,0);
        createCover(4,0);
    }else{
        if(mode==="team"){
            for(let x of [-27,27]){
                for(let z of [-28,28]){
                    createHouse(x,z);
                }
            }

            for(let x of [-18,-8,8,18]){
                for(let z of [-10,10]){
                    createCover(x,z);
                }
            }
        }else{
            for(let x of [-70,-44,-14,14,44,70]){
                for(let z of [-70,-44,-14,14,44,70]){
                    if(Math.random()<.47){
                        createHouse(x,z);
                    }
                }
            }
        }

        const treeCount=mode==="team"?35:100;

        for(let i=0;i<treeCount;i++){
            const p=freePosition(8);

            if(
                Math.abs(Math.abs(p.x)-mapSize*.33)<5||
                Math.abs(Math.abs(p.z)-mapSize*.33)<5
            )continue;

            if(blocked(p.x,p.z,1.8))continue;

            if(Math.random()<.72){
                createTree(p.x,p.z);
            }else{
                createRock(p.x,p.z);
            }
        }

        for(let i=0;i<(mode==="team"?12:24);i++){
            const p=freePosition(4);

            createChest(p.x,p.z);
        }

        for(let i=0;i<50;i++){
            const p=freePosition(4);

            createLoot(
                p.x,p.z,
                pick(
                    mode==="zero"?
                    ["med","shield","ammo"]:
                    ["med","shield","ammo","wood"]
                )
            );
        }
    }

    storm={
        radius:mapSize*1.43,
        x:0,
        z:0
    };

    stormMesh=mesh(
        world,
        geo(
            "storm",
            ()=>new T.CylinderGeometry(
                1,1,90,128,1,true
            )
        ),
        new T.MeshBasicMaterial({
            color:0x9c47ff,
            transparent:true,
            opacity:.29,
            side:T.DoubleSide,
            depthWrite:false
        }),
        0,40,0
    );

    stormMesh.visible=modes[mode].storm;

    stormMesh.scale.set(
        storm.radius,1,storm.radius
    );

    stormMesh.castShadow=false;

    muzzleLight=new T.PointLight(
        0xffb649,0,6
    );

    world.add(muzzleLight);
}

/* =====================================================
   ИГРОКИ И ФИЗИКА
===================================================== */

const botNames=[
    "Nova","Frost","Neon","Ghost",
    "Spectre","Raptor","Vortex","Titan",
    "Apex","Orbit","Venom","Pixel",
    "Echo","Storm","Blade","Blaze",
    "Iceberg","Rocket","Shadow","Raven",
    "Jade","Cyber","Delta","Hunter"
];

function actor(position,skinId,isPlayer=false,team=-1){
    const model=character(skinId);

    model.position.copy(position);

    world.add(model);

    const a={
        id:actors.length,
        name:isPlayer?
            account.name:
            botNames[(actors.length-1+24)%24],

        model,
        pos:model.position,

        player:isPlayer,
        team,
        alive:true,

        hp:100,
        shield:mode==="box"?100:50,
        energy:mode==="zero"?50:0,

        lastDamage:-10,
        immune:0,

        kills:0,
        deaths:0,

        wood:mode==="box"?999:120,
        med:2,
        potions:2,

        weapon:0,
        ammo:[30,6],

        reserve:
            mode==="box"?
            [999,999]:
            [180,42],

        cooldown:0,
        reload:0,

        velocityY:0,
        grounded:true,

        dashTime:0,
        dashCD:0,
        dashX:0,
        dashZ:0,

        buildCD:0,

        target:null,
        think:0,
        wander:rand(0,TAU),
        wanderTime:0,
        strafe:Math.random()>.5?1:-1,
        stuck:0,

        respawn:0,
        hitbox:new T.Box3()
    };

    if(mode==="team"&&!isPlayer){
        const teamColor=
            team===0?0x32cdff:0xff4747;

        const marker=ring(
            model,.26,.027,
            luminous(teamColor),
            0,2.17,0
        );

        marker.castShadow=false;
    }

    actors.push(a);

    return a;
}

function distance(a,b){
    return Math.hypot(
        a.pos.x-b.pos.x,
        a.pos.z-b.pos.z
    );
}

function enemies(a,b){
    if(a===b)return false;

    if(mode==="team"){
        return a.team!==b.team;
    }

    return true;
}

function move(a,dx,dz){
    const p=a.pos;

    const oldX=p.x;
    const oldZ=p.z;

    const steps=Math.max(
        1,
        Math.ceil(Math.hypot(dx,dz)/.18)
    );

    for(let i=0;i<steps;i++){
        const nx=p.x+dx/steps;
        const nz=p.z+dz/steps;

        if(!blocked(nx,p.z,.34,p.y)){
            p.x=nx;
        }

        if(!blocked(p.x,nz,.34,p.y)){
            p.z=nz;
        }

        if(a.grounded){
            p.y=groundHeight(p.x,p.z,p.y);
        }
    }

    return Math.hypot(
        p.x-oldX,p.z-oldZ
    )>.0001;
}

function physics(a,dt){
    a.velocityY-=20*dt;

    const floor=groundHeight(
        a.pos.x,a.pos.z,a.pos.y
    );

    let nextY=a.pos.y+a.velocityY*dt;

    if(nextY<=floor&&a.velocityY<=0){
        nextY=floor;

        a.velocityY=0;
        a.grounded=true;
    }else{
        a.grounded=false;
    }

    if(mode==="box"&&nextY>6){
        nextY=6;
        a.velocityY=Math.min(0,a.velocityY);
    }

    a.pos.y=Math.max(0,nextY);

    a.cooldown=Math.max(0,a.cooldown-dt);
    a.buildCD=Math.max(0,a.buildCD-dt);
    a.dashCD=Math.max(0,a.dashCD-dt);
    a.immune=Math.max(0,a.immune-dt);

    if(
        mode==="zero"&&
        matchTime-a.lastDamage>5
    ){
        a.energy=Math.min(
            50,a.energy+12*dt
        );
    }

    if(a.reload>0){
        a.reload-=dt;

        if(a.reload<=0){
            a.reload=0;

            const i=a.weapon;

            const amount=Math.min(
                weapons[i].magazine-a.ammo[i],
                a.reserve[i]
            );

            a.ammo[i]+=amount;
            a.reserve[i]-=amount;

            if(a.player){
                sound(450,.1,.045,240);
            }
        }
    }
}

function updateHitbox(a){
    const p=a.pos;

    a.hitbox.min.set(
        p.x-.39,
        p.y,
        p.z-.39
    );

    a.hitbox.max.set(
        p.x+.39,
        p.y+1.92,
        p.z+.39
    );
}

/* =====================================================
   РАСЧЁТ ПОПАДАНИЙ
===================================================== */

const ray=new T.Ray();
const intersection=new V();

function cast(
    origin,direction,range,
    owner=null,
    includeActors=true
){
    ray.set(origin,direction);

    let closest=range;
    let target=null;
    let obstacleHit=null;

    for(const col of colliders){
        if(col.owner.dead)continue;

        if(ray.intersectBox(
            col.box,intersection
        )){
            const d=intersection.distanceTo(origin);

            if(d<closest){
                closest=d;
                obstacleHit=col.owner;
                target=null;
            }
        }
    }

    if(includeActors){
        for(const a of actors){
            if(
                !a.alive||
                a===owner||
                (owner&&!enemies(owner,a))
            )continue;

            updateHitbox(a);

            if(ray.intersectBox(
                a.hitbox,intersection
            )){
                const d=intersection.distanceTo(origin);

                if(d<closest){
                    closest=d;
                    target=a;
                    obstacleHit=null;
                }
            }
        }
    }

    if(direction.y<-.00001){
        const floor=-origin.y/direction.y;

        if(floor>0&&floor<closest){
            closest=floor;
            target=null;
            obstacleHit=null;
        }
    }

    return {
        target,
        obstacle:obstacleHit,
        distance:closest,

        point:origin.clone()
            .addScaledVector(direction,closest)
    };
}

/* =====================================================
   ЭФФЕКТЫ
===================================================== */

function tracer(start,end,color=0xffe486){
    const len=start.distanceTo(end);

    if(len<.025)return;

    const m=box(
        world,.018,.018,len,
        luminous(color)
    );

    m.position.copy(start).lerp(end,.5);

    m.lookAt(end);

    m.castShadow=false;
    m.receiveShadow=false;

    particles.push({
        model:m,
        life:.055
    });
}

function burst(position,color,count=9){
    const amount=
        account.quality==="low"?
        Math.min(4,count):count;

    for(let i=0;i<amount;i++){
        const m=box(
            world,.067,.067,.067,
            luminous(color),
            position.x,
            position.y,
            position.z
        );

        m.castShadow=false;

        particles.push({
            model:m,
            velocity:vector(
                rand(-3,3),
                rand(.4,4),
                rand(-3,3)
            ),
            life:rand(.16,.46)
        });
    }
}

function smoke(position){
    if(account.quality==="low")return;

    for(let i=0;i<3;i++){
        const m=sphere(
            world,.07,
            material(0x9ca6ad),
            position.x+rand(-.04,.04),
            position.y,
            position.z
        );

        m.castShadow=false;

        particles.push({
            model:m,
            velocity:vector(
                rand(-.3,.3),
                rand(.45,.9),
                rand(-.3,.3)
            ),
            smoke:true,
            life:rand(.13,.25)
        });
    }
}

function updateParticles(dt){
    for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];

        p.life-=dt;

        if(p.velocity){
            if(!p.smoke){
                p.velocity.y-=9*dt;
            }

            p.model.position.addScaledVector(
                p.velocity,dt
            );

            p.model.rotation.x+=dt*7;

            if(p.smoke){
                p.model.scale.multiplyScalar(
                    Math.max(.1,1-dt*3)
                );
            }
        }

        if(p.life<=0){
            world.remove(p.model);
            particles.splice(i,1);
        }
    }

    muzzleLight.intensity=Math.max(
        0,muzzleLight.intensity-dt*115
    );
}

function message(text,duration=1.8){
    $("matchMessage").textContent=text;

    messageTime=duration;
}

function addFeed(text,mine=false){
    feed.unshift({
        text,
        mine,
        life:5
    });

    if(feed.length>5)feed.pop();

    renderFeed();
}

function renderFeed(){
    const container=$("killFeed");

    container.replaceChildren();

    for(const item of feed){
        const div=document.createElement("div");

        div.className=
            "feedItem"+(item.mine?" mine":"");

        div.textContent=item.text;

        container.appendChild(div);
    }
}

/* =====================================================
   УРОН И ВОЗРОЖДЕНИЕ
===================================================== */

function damage(a,amount,source=null,stormDamage=false){
    if(!a.alive)return;

    if(a.immune>0&&!stormDamage)return;

    if(
        source&&
        !enemies(source,a)
    )return;

    if(!stormDamage){
        a.lastDamage=matchTime;

        const energyAbsorb=Math.min(
            amount,a.energy
        );

        a.energy-=energyAbsorb;
        amount-=energyAbsorb;

        const shieldAbsorb=Math.min(
            amount,a.shield
        );

        a.shield-=shieldAbsorb;
        amount-=shieldAbsorb;
    }

    a.hp-=amount;

    if(a===player&&!stormDamage){
        damageFlash=.34;
    }

    if(source===player){
        hitTimer=.14;

        sound(840,.055,.026,470);
    }

    if(
        source&&
        source.alive&&
        !a.player
    ){
        a.target=source;
        a.think=.2;
    }

    if(a.hp<=0){
        eliminate(a,source,stormDamage);
    }
}

function eliminate(a,source,stormDamage){
    if(!a.alive)return;

    a.hp=0;
    a.alive=false;
    a.model.visible=false;
    a.deaths++;

    burst(
        a.pos.clone().add(vector(0,1,0)),
        0x7ce3ff,
        24
    );

    if(source){
        source.kills++;

        if(mode==="team"){
            scores[source.team]++;
        }

        if(source===player){
            message("ELIMINATION • +100 V-BUCKS");

            sound(620,.2,.06,1200);
        }
    }

    const killer=stormDamage?
        "STORM":
        source?source.name:"ARENA";

    addFeed(
        killer+" ➜ "+a.name,
        source===player
    );

    if(mode==="team"){
        a.respawn=3.5;

        if(a===player){
            shooting=false;
            aiming=false;
        }
    }else if(a!==player){
        createLoot(a.pos.x,a.pos.z,"ammo");

        createLoot(
            a.pos.x+.7,
            a.pos.z,
            pick(
                mode==="zero"?
                ["med","shield"]:
                ["med","shield","wood"]
            )
        );
    }
}

function respawnActor(a){
    const spawn=freePosition(0,a.team);

    a.pos.copy(spawn);

    a.hp=100;
    a.shield=50;
    a.alive=true;
    a.model.visible=true;

    a.respawn=0;
    a.velocityY=0;
    a.grounded=true;
    a.target=null;

    a.ammo=[30,6];
    a.reserve=[180,42];

    a.wood=120;
    a.med=2;
    a.potions=2;

    a.reload=0;
    a.cooldown=0;
    a.dashTime=0;
    a.immune=2;

    if(a===player){
        $("respawn").textContent="";

        yaw=a.team===0?-PI/2:PI/2;

        pitch=-.14;

        message("RESPAWN • 2 SEC PROTECTION");
    }
}

function damageObstacle(o,amount){
    if(!o||o.dead)return;

    if(!Number.isFinite(o.hp))return;

    o.hp-=amount;

    if(o.hp>0)return;

    if(o.type==="chest"&&!o.opened){
        openChest(o);
    }

    o.dead=true;

    world.remove(o.model);

    obstacles=obstacles.filter(item=>item!==o);

    colliders=colliders.filter(col=>col.owner!==o);

    burst(
        vector(o.x,1.1,o.z),
        o.type==="rock"?0x94a5b8:0xe7a55b,
        24
    );

    if(
        modes[mode].building&&
        (o.type==="tree"||o.type==="wall")
    ){
        createLoot(o.x,o.z,"wood");
    }
}

/* =====================================================
   ОРУЖИЕ
===================================================== */

function reloadWeapon(a){
    const i=a.weapon;

    if(
        a.reload>0||
        a.ammo[i]>=weapons[i].magazine||
        a.reserve[i]<=0
    )return;

    a.reload=weapons[i].reload;

    if(a.player){
        sound(180,.15,.045,380);
    }
}

function changeWeapon(i){
    if(!player||!player.alive)return;

    if(player.weapon===i)return;

    player.weapon=i;
    player.reload=0;

    player.cooldown=Math.max(
        player.cooldown,.15
    );

    sound(360,.08,.035,220);
}

function firePlayer(){
    const a=player;

    if(
        !a.alive||
        a.cooldown>0||
        a.reload>0
    )return;

    const i=a.weapon;
    const gun=weapons[i];

    if(a.ammo[i]<=0){
        reloadWeapon(a);
        return;
    }

    a.ammo[i]--;

    a.cooldown=gun.rate;

    recoil=i===0?.09:.18;

    const center=vector();

    camera.getWorldDirection(center);

    const cameraHit=cast(
        camera.position,
        center,
        gun.range+5,
        a
    );

    a.model.updateMatrixWorld(true);

    const muzzle=vector();

    a.model.userData.muzzle
        .getWorldPosition(muzzle);

    const shoulder=a.pos.clone()
        .add(vector(0,1.33,0));

    const muzzleDelta=muzzle.clone()
        .sub(shoulder);

    const muzzleDistance=muzzleDelta.length();

    const obstruction=cast(
        shoulder,
        muzzleDelta.normalize(),
        muzzleDistance,
        a,
        false
    );

    if(obstruction.obstacle){
        muzzle.copy(shoulder);
    }

    const aimDirection=cameraHit.point.clone()
        .sub(muzzle)
        .normalize();

    const spread=gun.spread*(aiming?.43:1);

    for(let p=0;p<gun.pellets;p++){
        const dir=aimDirection.clone();

        dir.x+=rand(-spread,spread);
        dir.y+=rand(-spread,spread);
        dir.z+=rand(-spread,spread);

        dir.normalize();

        const result=cast(
            muzzle,dir,gun.range,a
        );

        tracer(muzzle,result.point);

        if(result.target){
            const headshot=
                result.point.y>
                result.target.pos.y+1.5;

            const amount=gun.damage*
                (headshot?1.55:1);

            damage(
                result.target,amount,a
            );

            burst(
                result.point,
                result.target.shield>0?
                0x58d7ff:0xffbd64,
                5
            );
        }else if(result.obstacle){
            damageObstacle(
                result.obstacle,
                gun.damage
            );

            burst(result.point,0xffc764,3);
        }
    }

    muzzleLight.position.copy(muzzle);

    muzzleLight.intensity=i===0?6:11;

    smoke(muzzle);

    pitch=clamp(
        pitch+(i===0?.005:.026),
        -1.12,.8
    );

    sound(
        i===0?240:145,
        i===0?.10:.21,
        .075,
        32,
        "sawtooth"
    );

    if(a.ammo[i]<=0){
        reloadWeapon(a);
    }
}

/* =====================================================
   СТРОИТЕЛЬСТВО
===================================================== */

function build(a,type){
    if(
        !a.alive||
        a.buildCD>0||
        !modes[mode].building
    ){
        if(a.player&&!modes[mode].building){
            message("ZERO BUILD • BUILDING DISABLED");
        }

        return;
    }

    if(a.wood<10){
        if(a.player)message("NOT ENOUGH WOOD");
        return;
    }

    let dx,dz;

    if(a.player){
        dx=-Math.sin(yaw);
        dz=-Math.cos(yaw);
    }else if(a.target){
        dx=a.target.pos.x-a.pos.x;
        dz=a.target.pos.z-a.pos.z;
    }else{
        return;
    }

    if(Math.abs(dx)>Math.abs(dz)){
        dx=Math.sign(dx);
        dz=0;
    }else{
        dz=Math.sign(dz);
        dx=0;
    }

    const ramp=type==="ramp";

    const distance=ramp?2.65:2.8;

    const x=a.pos.x+dx*distance;
    const z=a.pos.z+dz*distance;

    const y=Math.max(
        0,
        Math.round(a.pos.y*4)/4
    );

    const w=ramp?4:(dx!==0?.24:4);
    const d=ramp?4:(dz!==0?.24:4);

    const bounds=new T.Box3(
        vector(x-w/2,y+.05,z-d/2),
        vector(x+w/2,y+2.95,z+d/2)
    );

    const invalid=
        Math.abs(x)+w/2>mapSize||
        Math.abs(z)+d/2>mapSize||
        (mode==="box"&&y>4.9)||
        colliders.some(c=>
            !c.owner.dead&&
            c.box.intersectsBox(bounds)
        )||
        actors.some(other=>
            other.alive&&
            intersectsXZ(
                bounds,
                other.pos.x,
                other.pos.z,
                .34
            )&&
            other.pos.y<y+2.95&&
            other.pos.y+1.8>y
        );

    if(invalid){
        if(a.player){
            message("CANNOT BUILD HERE",.75);
        }

        return;
    }

    const o=obstacle(type,x,z,ramp?175:220);

    const wood=textured("wood");

    const g=o.model;

    g.position.y=y;

    if(!ramp){
        if(dx!==0)g.rotation.y=PI/2;

        for(let i=0;i<8;i++){
            box(
                g,.48,2.96,.19,
                wood,-1.75+i*.5,
                1.48,0
            );
        }

        for(let i=0;i<3;i++){
            box(
                g,4,.15,.25,
                0x86512d,
                0,.27+i*1.23,0
            );
        }

        const brace=box(
            g,.14,4.65,.26,
            0x96613a,0,1.5,.01
        );

        brace.rotation.z=.89;

        addCollider(o,x,y,z,w,3,d);
    }else{
        const steps=16;

        const angle=Math.atan2(dx,dz);

        g.rotation.y=angle;

        const slope=box(
            g,4,.17,5,
            wood,0,1.5,0
        );

        slope.rotation.x=-Math.atan2(3,4);

        for(let side of [-1,1]){
            const rail=box(
                g,.12,.22,5,
                0x825336,
                side*1.87,
                1.54,
                0
            );

            rail.rotation.x=slope.rotation.x;
        }

        for(let i=0;i<steps;i++){
            const f=(i+.5)/steps;
            const offset=-2+f*4;

            const px=x+dx*offset;
            const pz=z+dz*offset;

            const height=(i+1)/steps*3;

            addCollider(
                o,
                px,y,pz,
                dx!==0?4/steps:4,
                height,
                dz!==0?4/steps:4,
                true
            );
        }
    }

    a.wood-=10;

    a.buildCD=a.player?.33:3;

    burst(vector(x,y+1,z),0xffcf76,16);

    if(a.player){
        sound(280,.15,.07,85);
    }
}

/* =====================================================
   ЛУТ
===================================================== */

function nearestChest(){
    let nearest=null;
    let best=2.7;

    for(const o of obstacles){
        if(
            o.type!=="chest"||
            o.opened||
            o.dead
        )continue;

        const d=Math.hypot(
            player.pos.x-o.x,
            player.pos.z-o.z
        );

        if(d<best){
            best=d;
            nearest=o;
        }
    }

    return nearest;
}

function updateLoot(dt){
    for(let i=pickups.length-1;i>=0;i--){
        const item=pickups[i];

        item.model.rotation.y+=dt*1.7;

        item.model.position.y=
            .52+Math.sin(clock*3+item.phase)*.12;

        if(!player.alive)continue;

        const d=Math.hypot(
            player.pos.x-item.x,
            player.pos.z-item.z
        );

        if(d>1.42||player.pos.y>1.8)continue;

        if(item.type==="ammo"){
            player.reserve[0]+=40;
            player.reserve[1]+=8;

            message("+48 AMMO",.85);
        }

        if(item.type==="wood"){
            player.wood+=30;

            message("+30 WOOD",.85);
        }

        if(item.type==="med"){
            player.med++;

            message("+1 MEDKIT",.85);
        }

        if(item.type==="shield"){
            player.potions++;

            message("+1 SHIELD",.85);
        }

        world.remove(item.model);

        pickups.splice(i,1);

        sound(680,.12,.038,1050);
    }

    $("interaction").textContent=
        player.alive&&nearestChest()?
        "[E] OPEN CHEST":"";
}

function heal(){
    if(
        !player.alive||
        player.med<=0||
        player.hp>=100
    )return;

    player.med--;

    player.hp=Math.min(
        100,player.hp+55
    );

    burst(
        player.pos.clone().add(vector(0,1,0)),
        0x69ff92,12
    );

    message("HEALTH RESTORED");

    sound(500,.22,.055,1000);
}

function shield(){
    if(
        !player.alive||
        player.potions<=0||
        player.shield>=100
    )return;

    player.potions--;

    player.shield=Math.min(
        100,player.shield+50
    );

    burst(
        player.pos.clone().add(vector(0,1,0)),
        0x5ddaff,12
    );

    message("SHIELD RESTORED");

    sound(650,.22,.06,1200);
}

/* =====================================================
   ИСКУССТВЕННЫЙ ИНТЕЛЛЕКТ
===================================================== */

function findTarget(a){
    let nearest=null;
    let best=mode==="box"?100:52;

    let fallback=null;
    let fallbackDistance=Infinity;

    for(const b of actors){
        if(!b.alive||!enemies(a,b))continue;

        const d=distance(a,b);

        if(d<fallbackDistance){
            fallback=b;
            fallbackDistance=d;
        }

        if(d>=best)continue;

        const start=a.pos.clone()
            .add(vector(0,1.35,0));

        const target=b.pos.clone()
            .add(vector(0,1.1,0));

        const dir=target.sub(start);

        const length=dir.length();

        const result=cast(
            start,dir.normalize(),
            length,a,false
        );

        if(!result.obstacle){
            nearest=b;
            best=d;
        }
    }

    return nearest||fallback;
}

function botShoot(a){
    const target=a.target;

    if(!target||!target.alive)return;

    const d=distance(a,target);

    if(d>48||a.cooldown>0)return;

    const start=a.pos.clone()
        .add(vector(0,1.34,0));

    const destination=target.pos.clone()
        .add(vector(0,1.1,0));

    const error=
        mode==="box"?
        .12+d*.019:
        .18+d*.035;

    destination.x+=rand(-error,error);
    destination.y+=rand(-error,error);
    destination.z+=rand(-error,error);

    const direction=destination
        .sub(start)
        .normalize();

    const result=cast(
        start,direction,54,a
    );

    a.cooldown=
        mode==="box"?
        rand(.24,.42):
        rand(.38,.73);

    if(result.target){
        damage(
            result.target,
            d<8?rand(13,23):rand(8,14),
            a
        );
    }else if(result.obstacle){
        const o=result.obstacle;

        if(
            o.type==="wall"||
            o.type==="ramp"||
            o.type==="cover"
        ){
            damageObstacle(o,26);
        }
    }

    if(distance(a,player)<50){
        tracer(start,result.point,0xffae65);

        if(distance(a,player)<25){
            sound(180,.08,.008,38,"sawtooth");
        }
    }
}

function updateBot(a,dt){
    a.think-=dt;
    a.wanderTime-=dt;

    if(
        a.think<=0||
        !a.target||
        !a.target.alive
    ){
        a.think=rand(.27,.59);

        a.target=findTarget(a);

        if(Math.random()<.2){
            a.strafe*=-1;
        }
    }

    let dx=0;
    let dz=0;
    let speed=mode==="zero"?5.9:4.5;

    if(a.target){
        const b=a.target;

        const d=Math.max(.01,distance(a,b));

        const ux=(b.pos.x-a.pos.x)/d;
        const uz=(b.pos.z-a.pos.z)/d;

        const desiredAngle=Math.atan2(ux,uz);

        const angleDiff=Math.atan2(
            Math.sin(
                desiredAngle-a.model.rotation.y
            ),
            Math.cos(
                desiredAngle-a.model.rotation.y
            )
        );

        a.model.rotation.y+=angleDiff*
            Math.min(1,dt*9);

        if(d>15){
            dx=ux;
            dz=uz;
        }else{
            dx=uz*a.strafe*.7;
            dz=-ux*a.strafe*.7;

            if(d<4.5){
                dx-=ux*.7;
                dz-=uz*.7;
            }
        }

        botShoot(a);

        if(
            modes[mode].building&&
            a.wood>=10&&
            a.buildCD<=0&&
            d<20&&
            (
                mode==="box"||
                a.hp<42
            )&&
            Math.random()<dt*.22
        ){
            build(
                a,
                Math.random()<.25?
                "ramp":"wall"
            );
        }
    }else{
        if(a.wanderTime<=0){
            a.wander=rand(0,TAU);

            a.wanderTime=rand(1,3.4);
        }

        dx=Math.sin(a.wander);
        dz=Math.cos(a.wander);

        a.model.rotation.y=a.wander;
    }

    const zoneDistance=Math.hypot(
        a.pos.x-storm.x,
        a.pos.z-storm.z
    );

    if(
        modes[mode].storm&&
        zoneDistance>storm.radius-6
    ){
        dx=(storm.x-a.pos.x)/(zoneDistance||1);
        dz=(storm.z-a.pos.z)/(zoneDistance||1);

        speed=6.8;
    }

    const length=Math.hypot(dx,dz)||1;

    dx/=length;
    dz/=length;

    const aheadX=a.pos.x+dx*1.25;
    const aheadZ=a.pos.z+dz*1.25;

    if(blocked(aheadX,aheadZ,.4,a.pos.y)){
        const side=a.strafe;

        const options=[
            side*PI*.4,
            -side*PI*.4,
            side*PI*.7,
            -side*PI*.7,
            PI
        ];

        for(const angle of options){
            const nx=
                dx*Math.cos(angle)-
                dz*Math.sin(angle);

            const nz=
                dx*Math.sin(angle)+
                dz*Math.cos(angle);

            if(!blocked(
                a.pos.x+nx*1.15,
                a.pos.z+nz*1.15,
                .4,a.pos.y
            )){
                dx=nx;
                dz=nz;
                break;
            }
        }
    }

    const moved=move(
        a,
        dx*speed*dt,
        dz*speed*dt
    );

    if(!moved){
        a.stuck+=dt;

        if(a.stuck>.35){
            a.strafe*=-1;
            a.wander+=1.5;
            a.stuck=0;

            if(a.grounded){
                a.velocityY=6.3;
                a.grounded=false;
            }
        }
    }else{
        a.stuck=0;
    }

    physics(a,dt);

    if(distance(a,player)<65){
        animateCharacter(
            a.model,dt,
            clock+a.id,
            moved?.77:0,
            !a.grounded,
            false,false,false,true
        );
    }
}

/* =====================================================
   КАМЕРА И ПЕРЕДВИЖЕНИЕ
===================================================== */

function movementInput(){
    const forward=
        Number(!!keys.KeyW)-
        Number(!!keys.KeyS);

    const right=
        Number(!!keys.KeyD)-
        Number(!!keys.KeyA);

    let x=
        -Math.sin(yaw)*forward+
        Math.cos(yaw)*right;

    let z=
        -Math.cos(yaw)*forward-
        Math.sin(yaw)*right;

    const len=Math.hypot(x,z);

    if(len>1){
        x/=len;
        z/=len;
    }

    return {x,z};
}

function dash(){
    if(
        state!=="playing"||
        !player.alive||
        player.dashCD>0
    )return;

    const dir=movementInput();

    if(Math.hypot(dir.x,dir.z)<.1){
        dir.x=-Math.sin(yaw);
        dir.z=-Math.cos(yaw);
    }

    player.dashX=dir.x;
    player.dashZ=dir.z;

    player.dashTime=mode==="zero"?.22:.17;

    player.dashCD=mode==="zero"?2.1:3.5;

    burst(
        player.pos.clone().add(vector(0,.4,0)),
        0x8eefff,15
    );

    sound(480,.23,.055,75);
}

function updateCamera(dt){
    const p=player.pos;

    const pivot=p.clone()
        .add(vector(0,1.53,0));

    const rotation=new T.Quaternion()
        .setFromEuler(
            new T.Euler(
                pitch,yaw,0,"YXZ"
            )
        );

    const offset=vector(
        aiming?.47:.78,
        aiming?.16:.32,
        aiming?2.05:4.25
    );

    offset.applyQuaternion(rotation);

    const length=offset.length();

    offset.normalize();

    const obstruction=cast(
        pivot,offset,length,
        player,false
    );

    const distance=Math.max(
        .17,obstruction.distance-.16
    );

    camera.position.copy(pivot)
        .addScaledVector(offset,distance);

    camera.quaternion.copy(rotation);

    const targetFov=aiming?48:
        player.dashTime>0?84:72;

    camera.fov=lerp(
        camera.fov,targetFov,
        1-Math.exp(-dt*13)
    );

    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    player.model.visible=
        player.alive&&distance>.84;
}

function updatePlayer(dt){
    const a=player;

    const dir=movementInput();

    let speed=
        mode==="zero"?7.2:5.9;

    if(keys.ShiftLeft||keys.ShiftRight){
        speed=mode==="zero"?11.5:9;
    }

    if(aiming)speed=3.25;

    let moved=false;

    if(a.dashTime>0){
        a.dashTime-=dt;

        moved=move(
            a,
            a.dashX*23*dt,
            a.dashZ*23*dt
        );
    }else{
        moved=move(
            a,
            dir.x*speed*dt,
            dir.z*speed*dt
        );
    }

    physics(a,dt);

    a.model.rotation.y=yaw+PI;

    animateCharacter(
        a.model,
        dt,clock,
        moved?speed/9:0,
        !a.grounded,
        aiming,
        a.dashTime>0,
        false,true
    );

    a.model.userData.gun.rotation.x=
        -pitch*.68-recoil;

    a.model.userData.gun.scale.z=
        a.weapon===0?1:.78;

    updateCamera(dt);

    if(shooting)firePlayer();

    gameSun.position.set(
        a.pos.x+22,
        38,
        a.pos.z+17
    );

    gameSun.target.position.copy(a.pos);

    gameSun.target.updateMatrixWorld();
}

/* =====================================================
   БУРЯ
===================================================== */

function updateStorm(dt){
    if(!modes[mode].storm)return;

    const wait=30;
    const duration=220;

    const progress=clamp(
        (matchTime-wait)/duration,
        0,1
    );

    storm.radius=
        mapSize*1.43*(1-progress);

    storm.x=Math.sin(progress*PI)*9;

    storm.z=Math.sin(progress*PI*1.5)*7;

    stormMesh.position.x=storm.x;
    stormMesh.position.z=storm.z;

    stormMesh.scale.set(
        Math.max(.01,storm.radius),
        1,
        Math.max(.01,storm.radius)
    );

    for(const a of actors){
        if(!a.alive)continue;

        const outside=Math.hypot(
            a.pos.x-storm.x,
            a.pos.z-storm.z
        )>storm.radius;

        if(outside){
            const damageRate=
                progress>.9?18:
                progress>.65?9:
                progress>.3?5:3;

            damage(
                a,
                damageRate*dt,
                null,true
            );
        }
    }

    const outside=Math.hypot(
        player.pos.x-storm.x,
        player.pos.z-storm.z
    )>storm.radius;

    $("stormOverlay").style.opacity=
        outside?1:0;

    $("stormInfo").textContent=
        outside?
        "⚠ RUN TO SAFE ZONE":
        matchTime<wait?
        "STORM IN "+Math.ceil(wait-matchTime)+" SEC":
        "STORM • "+Math.ceil(storm.radius)+" M";
}

/* =====================================================
   МИНИ-КАРТА
===================================================== */

const radar=$("minimap").getContext("2d");

function drawMap(){
    const size=320;
    const scale=size/(mapSize*2);

    const pos=n=>(n+mapSize)*scale;

    radar.fillStyle=
        mode==="box"?"#354967":"#57934d";

    radar.fillRect(0,0,size,size);

    if(mode!=="box"){
        radar.fillStyle="#7a8589";

        for(let n of [-mapSize*.33,mapSize*.33]){
            const w=6.6*scale;

            radar.fillRect(
                pos(n)-w/2,0,w,size
            );

            radar.fillRect(
                0,pos(n)-w/2,size,w
            );
        }
    }

    for(const o of obstacles){
        if(o.dead)continue;

        radar.fillStyle=
            o.type==="house"?"#d8b894":
            o.type==="tree"?"#2d6b40":
            o.type==="chest"?"#ffe16c":
            o.type==="wall"?"#e8ab68":
            o.type==="ramp"?"#b58154":
            "#7b878e";

        for(const c of o.boxes){
            const b=c.box;

            radar.fillRect(
                pos(b.min.x),
                pos(b.min.z),
                Math.max(
                    2,(b.max.x-b.min.x)*scale
                ),
                Math.max(
                    2,(b.max.z-b.min.z)*scale
                )
            );
        }
    }

    if(modes[mode].storm){
        radar.beginPath();

        radar.rect(0,0,size,size);

        radar.arc(
            pos(storm.x),
            pos(storm.z),
            storm.radius*scale,
            0,TAU,true
        );

        radar.fillStyle="#8a3ed099";
        radar.fill("evenodd");

        radar.beginPath();

        radar.arc(
            pos(storm.x),
            pos(storm.z),
            storm.radius*scale,
            0,TAU
        );

        radar.lineWidth=3;
        radar.strokeStyle="white";
        radar.stroke();
    }

    for(const a of actors){
        if(!a.alive||a===player)continue;

        const friendly=
            mode==="team"&&a.team===player.team;

        if(
            !friendly&&
            distance(a,player)>32
        )continue;

        radar.fillStyle=
            friendly?"#5de3ff":"#ff534e";

        radar.beginPath();

        radar.arc(
            pos(a.pos.x),
            pos(a.pos.z),
            4,0,TAU
        );

        radar.fill();
    }

    radar.save();

    radar.translate(
        pos(player.pos.x),
        pos(player.pos.z)
    );

    radar.rotate(-yaw);

    radar.beginPath();

    radar.moveTo(0,-12);
    radar.lineTo(8,9);
    radar.lineTo(0,5);
    radar.lineTo(-8,9);

    radar.closePath();

    radar.fillStyle="white";
    radar.fill();

    radar.restore();
}

/* =====================================================
   ИГРОВОЙ HUD
===================================================== */

function updateHUD(dt){
    const a=player;

    $("aliveCount").textContent=
        actors.filter(b=>b.alive).length;

    $("killCount").textContent=a.kills;

    $("healthFill").style.width=
        clamp(a.hp,0,100)+"%";

    $("shieldFill").style.width=
        clamp(a.shield,0,100)+"%";

    $("healthValue").textContent=
        "✚ "+Math.ceil(a.hp);

    $("shieldValue").textContent=
        "◈ "+Math.ceil(a.shield);

    $("energyFill").style.width=
        a.energy*2+"%";

    $("energyValue").textContent=
        "⚡ "+Math.ceil(a.energy);

    $("resources").textContent=
        mode==="zero"?
        "ZERO BUILD":
        "WOOD: "+a.wood;

    $("medCount").textContent=a.med;

    $("potionCount").textContent=a.potions;

    $("ammo0").textContent=a.ammo[0];
    $("ammo1").textContent=a.ammo[1];

    $("weapon0").classList.toggle(
        "selected",a.weapon===0
    );

    $("weapon1").classList.toggle(
        "selected",a.weapon===1
    );

    $("weaponLabel").textContent=
        weapons[a.weapon].name;

    $("ammoDisplay").textContent=
        a.reload>0?
        "RELOAD "+a.reload.toFixed(1):
        a.ammo[a.weapon]+" / "+a.reserve[a.weapon];

    $("dashInfo").textContent=
        a.dashCD>0?
        "DASH "+a.dashCD.toFixed(1)+" SEC":
        "⚡ DASH READY";

    $("blueScore").textContent=scores[0];
    $("redScore").textContent=scores[1];

    damageFlash=Math.max(0,damageFlash-dt);

    hitTimer=Math.max(0,hitTimer-dt);
    recoil=Math.max(0,recoil-dt*.9);

    $("damageOverlay").style.opacity=
        damageFlash*2.6;

    $("crosshair").classList.toggle(
        "hit",hitTimer>0
    );

    messageTime-=dt;

    if(messageTime<=0){
        $("matchMessage").textContent="";
    }

    if(!a.alive&&mode==="team"){
        $("respawn").textContent=
            "RESPAWN IN "+Math.ceil(a.respawn);
    }

    let previous=feed.length;

    for(const item of feed){
        item.life-=dt;
    }

    feed=feed.filter(item=>item.life>0);

    if(previous!==feed.length){
        renderFeed();
    }

    mapTimer-=dt;

    if(mapTimer<=0){
        drawMap();
        mapTimer=.1;
    }
}

/* =====================================================
   НАЧАЛО МАТЧА
===================================================== */

function requestMouse(){
    try{
        const promise=canvas.requestPointerLock();

        if(promise?.catch){
            promise.catch(()=>{
                toast("Нажми на игровое поле для управления мышью");
            });
        }
    }catch(error){
        toast("Браузер не разрешил захват мыши");
    }
}

function resetInput(){
    shooting=false;
    aiming=false;
    dragging=false;

    for(const key of Object.keys(keys)){
        keys[key]=false;
    }
}

function startMatch(){
    initAudio();

    resetInput();

    state="playing";

    $("lobby").classList.add("hidden");
    $("hud").classList.remove("hidden");
    $("pauseScreen").classList.add("hidden");

    $("stormInfo").classList.toggle(
        "hidden",!modes[mode].storm
    );

    $("teamScore").classList.toggle(
        "hidden",mode!=="team"
    );

    $("energyBar").classList.toggle(
        "hidden",mode!=="zero"
    );

    $("buildHelp").classList.toggle(
        "hidden",!modes[mode].building
    );

    $("stormOverlay").style.opacity=0;

    $("respawn").textContent="";
    $("interaction").textContent="";
    $("killFeed").replaceChildren();

    matchTime=0;
    scores=[0,0];

    yaw=0;
    pitch=-.14;

    damageFlash=0;
    hitTimer=0;
    recoil=0;
    mapTimer=0;

    requestMouse();

    createWorld();

    const config=modes[mode];

    let spawn=vector(0,0,0);

    if(mode==="team"){
        spawn=freePosition(0,0);
        yaw=-PI/2;
    }

    if(mode==="box"){
        spawn=vector(0,0,8);
    }

    player=actor(
        spawn,
        account.equipped,
        true,
        mode==="team"?0:-1
    );

    for(let i=1;i<config.players;i++){
        const team=
            mode==="team"?
            (i<10?0:1):-1;

        const position=
            mode==="box"?
            vector(0,0,-8):
            freePosition(
                mode==="team"?0:12,
                team
            );

        actor(
            position,
            Math.floor(Math.random()*skins.length),
            false,
            team
        );
    }

    camera.fov=72;

    updateCamera(1);

    message(config.title,2.8);

    sound(440,.23,.07,950);

    lastFrame=performance.now();
}

/* =====================================================
   РЕЗУЛЬТАТЫ МАТЧА
===================================================== */

function finishMatch(win){
    if(state!=="playing")return;

    state="finished";

    resetInput();

    document.exitPointerLock?.();

    const remaining=
        actors.filter(a=>a.alive).length;

    const place=win?1:remaining+1;

    const reward=
        player.kills*100+
        (win?750:50);

    const xp=
        player.kills*175+
        (win?1200:100);

    account.balance+=reward;
    account.xp+=xp;
    account.matches++;
    account.kills+=player.kills;

    if(win)account.wins++;

    save();

    updateAccount();

    $("pauseScreen").classList.remove("hidden");

    $("pauseTitle").textContent=
        win?"VICTORY!":
        mode==="team"?"DEFEAT":
        "PLACE #"+place;

    $("pauseTitle").style.color=
        win?"#ffe941":"#ffffff";

    $("resultInfo").innerHTML=
        modes[mode].title+
        "<br>Устранения: "+player.kills+
        "<br>Смерти: "+player.deaths+
        "<br>Время: "+Math.floor(matchTime)+" сек."+
        "<br>Награда: +"+reward+" V-Bucks"+
        "<br>Опыт: +"+xp+" XP"+
        (
            mode==="team"?
            "<br>Счёт: "+scores[0]+" : "+scores[1]:
            ""
        );

    $("resumeButton").textContent="PLAY AGAIN";

    if(win){
        [392,494,587,784,988,1175].forEach((n,i)=>{
            setTimeout(()=>{
                sound(n,.32,.08,n*1.25);
            },i*110);
        });
    }else{
        sound(300,.65,.085,65);
    }
}

function pause(){
    if(state!=="playing")return;

    state="paused";

    resetInput();

    document.exitPointerLock?.();

    $("pauseScreen").classList.remove("hidden");

    $("pauseTitle").textContent="PAUSED";
    $("pauseTitle").style.color="white";

    $("resultInfo").innerHTML=
        modes[mode].title+
        "<br>Устранения: "+player.kills+
        "<br>Награды начисляются после завершения матча.";

    $("resumeButton").textContent="RESUME";
}

function resume(){
    if(state==="finished"){
        startMatch();
        return;
    }

    if(state!=="paused")return;

    state="playing";

    $("pauseScreen").classList.add("hidden");

    requestMouse();

    lastFrame=performance.now();
}

function returnToLobby(){
    state="lobby";

    resetInput();

    document.exitPointerLock?.();

    $("pauseScreen").classList.add("hidden");
    $("hud").classList.add("hidden");

    $("lobby").classList.remove("hidden");

    disposeWorld();

    actors=[];
    obstacles=[];
    colliders=[];
    pickups=[];
    particles=[];

    player=null;

    camera.position.set(0,1.3,4.45);

    openPage("play");

    updateAccount();
}

$("playButton").onclick=startMatch;

$("resumeButton").onclick=resume;

$("leaveButton").onclick=returnToLobby;

/* =====================================================
   УПРАВЛЕНИЕ
===================================================== */

addEventListener("keydown",e=>{
    if(e.code==="Escape"){
        if(state==="playing"){
            pause();
        }else if(state==="lobby"){
            $("modes").classList.add("hidden");

            if(page!=="play"){
                openPage("play");
            }
        }

        return;
    }

    if(state!=="playing"||!player)return;

    if([
        "Space","ControlLeft",
        "ControlRight"
    ].includes(e.code)){
        e.preventDefault();
    }

    keys[e.code]=true;

    if(e.repeat||!player.alive)return;

    switch(e.code){
        case "Space":
            if(player.grounded){
                player.velocityY=
                    mode==="zero"?8.3:7.5;

                player.grounded=false;
            }
            break;

        case "ControlLeft":
        case "ControlRight":
            dash();
            break;

        case "Digit1":
            changeWeapon(0);
            break;

        case "Digit2":
            changeWeapon(1);
            break;

        case "KeyR":
            reloadWeapon(player);
            break;

        case "KeyQ":
            build(player,"wall");
            break;

        case "KeyC":
            build(player,"ramp");
            break;

        case "KeyF":
            heal();
            break;

        case "KeyG":
            shield();
            break;

        case "KeyE":{
            const chest=nearestChest();

            if(chest)openChest(chest);

            break;
        }
    }
});

addEventListener("keyup",e=>{
    keys[e.code]=false;
});

canvas.addEventListener("mousedown",e=>{
    if(state==="lobby"){
        if(e.button===0)dragging=true;

        return;
    }

    if(
        state!=="playing"||
        !player||
        !player.alive
    )return;

    if(document.pointerLockElement!==canvas){
        requestMouse();
        return;
    }

    if(e.button===0)shooting=true;
    if(e.button===2)aiming=true;
});

addEventListener("mouseup",e=>{
    if(e.button===0){
        shooting=false;
        dragging=false;
    }

    if(e.button===2){
        aiming=false;
    }
});

addEventListener("mousemove",e=>{
    if(state==="lobby"&&dragging){
        heroRotation+=e.movementX*.013;
        return;
    }

    if(
        state!=="playing"||
        document.pointerLockElement!==canvas
    )return;

    const sensitivity=
        account.sensitivity*.00042*
        (aiming?.63:1);

    yaw-=e.movementX*sensitivity;

    pitch=clamp(
        pitch-e.movementY*sensitivity,
        -1.12,.8
    );
});

canvas.addEventListener("contextmenu",e=>{
    e.preventDefault();
});

canvas.addEventListener("wheel",e=>{
    if(state!=="playing"||!player)return;

    e.preventDefault();

    changeWeapon(1-player.weapon);
},{passive:false});

document.addEventListener("pointerlockchange",()=>{
    if(
        state==="playing"&&
        document.pointerLockElement!==canvas
    ){
        pause();
    }
});

addEventListener("blur",()=>{
    resetInput();

    if(state==="playing"){
        pause();
    }
});

/* =====================================================
   ОСНОВНОЙ ИГРОВОЙ ЦИКЛ
===================================================== */

function updateGame(dt){
    matchTime+=dt;

    if(player.alive){
        updatePlayer(dt);
    }

    for(const a of actors){
        if(!a.alive){
            if(mode==="team"){
                a.respawn-=dt;

                if(a.respawn<=0){
                    respawnActor(a);
                }
            }

            continue;
        }

        if(!a.player){
            updateBot(a,dt);
        }
    }

    updateLoot(dt);
    updateParticles(dt);
    updateStorm(dt);
    updateHUD(dt);

    if(mode==="team"){
        if(scores[0]>=50||scores[1]>=50){
            finishMatch(scores[0]>=50);
        }

        return;
    }

    if(!player.alive){
        finishMatch(false);
        return;
    }

    const alive=actors.filter(a=>a.alive);

    if(alive.length===1){
        finishMatch(true);
    }
}

let lastFrame=performance.now();

let fpsFrames=0;
let fpsTime=0;

function loop(now){
    requestAnimationFrame(loop);

    const dt=clamp(
        (now-lastFrame)/1000,
        0,.05
    );

    lastFrame=now;

    clock+=dt;

    if(state==="lobby"){
        updateLobby(dt);
    }else if(world){
        if(state==="playing"){
            updateGame(dt);
        }

        renderer.render(world,camera);
    }

    if(account.fps){
        fpsFrames++;
        fpsTime+=dt;

        if(fpsTime>.5){
            $("fps").textContent=
                Math.round(fpsFrames/fpsTime)+
                " FPS • "+
                canvas.width+"×"+canvas.height;

            fpsFrames=0;
            fpsTime=0;
        }
    }
}

/* =====================================================
   ЗАПУСК
===================================================== */

$("loadingText").textContent="СОЗДАНИЕ НЕОНОВОГО ЛОББИ...";

createLobby();

updateAccount();

updateMode();

updateImportStatus();

loadImages();

camera.position.set(0,1.3,4.45);

updateLobby(.016);

$("loading").classList.add("hidden");

requestAnimationFrame(loop);